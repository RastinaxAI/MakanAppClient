import type { components } from '@/generated/api/schema';
import { ApiError } from '@/lib/api/errors';
type Page = components['schemas']['AccountChangePageResult'];
/** Opaque cursor belongs to this instance only. Never persisted/shared across sessions. */
export class AccountReplay {
  private cursor: string | undefined;
  private boundary: string | undefined;
  private seen = new Set<string>();
  private running = false;
  private stopped = false;
  private retryAt = 0;
  private needsSnapshot = false;
  constructor(
    private read: (path: string) => Promise<Page>,
    private invalidate: () => Promise<unknown> | void,
    private scope?: 'Personal',
    private endpoint = '/api/v1/realtime/changes',
  ) {}
  stop() {
    this.stopped = true;
    this.cursor = undefined;
    this.seen.clear();
  }
  private defer(milliseconds: number) {
    this.retryAt = Date.now() + milliseconds;
    return milliseconds;
  }
  private async refreshSnapshots() {
    if (!this.needsSnapshot || this.stopped) return;
    await this.invalidate();
    this.needsSnapshot = false;
  }
  private async resynchronize() {
    this.cursor = undefined;
    this.boundary = undefined;
    this.seen.clear();
    this.needsSnapshot = true;
    await this.refreshSnapshots();
    return 1000;
  }
  async catchUp(): Promise<number> {
    if (this.running || this.stopped) return 5000;
    const remaining = this.retryAt - Date.now();
    if (remaining > 0) return remaining;
    this.running = true;
    try {
      if (this.needsSnapshot) await this.refreshSnapshots();
      for (let page = 0; page < 20 && !this.stopped; page++) {
        let next: Page;
        try {
          next = await this.read(
            this.endpoint +
              '?' +
              new URLSearchParams({
                limit: '100',
                ...(this.scope ? { scope: this.scope } : {}),
                ...(this.cursor ? { cursor: this.cursor } : {}),
              }),
          );
        } catch (error) {
          if (this.stopped) return 5000;
          if (error instanceof ApiError && [400, 401, 403].includes(error.status)) {
            this.stop();
            await this.invalidate();
            return 60000;
          }
          if (
            error instanceof ApiError &&
            error.status === 409 &&
            error.problem.code === 'REALTIME_RESYNC_REQUIRED'
          ) {
            return await this.resynchronize();
          }
          // Other streams and reconnects may wake this instance before the server allows a retry.
          const seconds = error instanceof ApiError ? error.problem.retryAfter : undefined;
          const delay = this.defer(seconds === undefined ? 5000 : Math.max(1000, seconds * 1000));
          await this.refreshSnapshots();
          return delay;
        }
        if (this.stopped) return 5000;
        const boundary = JSON.stringify([next.epoch, next.contextRevision]);
        if (this.cursor && this.boundary !== boundary) {
          return await this.resynchronize();
        }
        const initial = this.cursor === undefined;
        this.boundary = boundary;
        for (const event of next.changes) {
          const eventKey = event.eventId + ':' + event.streamVersion;
          if (this.seen.has(eventKey)) continue;
          this.seen.add(eventKey);
          this.needsSnapshot = true;
          if (this.seen.size > 2000) this.seen.delete(this.seen.values().next().value!);
        }
        this.cursor = next.nextCursor;
        const pageDelay = next.retryAfterMilliseconds ?? 0;
        const wait = next.hasMore && pageDelay > 0 ? this.defer(pageDelay) : 0;
        // Read authoritative snapshots after establishing a boundary, before replaying from it.
        if (initial) this.needsSnapshot = true;
        if (initial || wait || !next.hasMore) await this.refreshSnapshots();
        if (wait) return wait;
        if (!next.hasMore) {
          if (initial) return 0;
          return Math.max(1000, Math.min(next.retryAfterMilliseconds ?? 5000, 60000));
        }
      }
      await this.refreshSnapshots();
      return 1000;
    } finally {
      this.running = false;
    }
  }
}
