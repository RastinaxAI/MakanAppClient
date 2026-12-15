import 'server-only';
import { ApiError } from '@/lib/api/errors';

export async function boundedMultipartForm(request: Request, maximum: number) {
  if (Number(request.headers.get('content-length')) > maximum) throw new ApiError(413);
  if (!request.body) throw new ApiError(400);
  let bytes = 0;
  const stream = request.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > maximum) throw new ApiError(413);
        controller.enqueue(chunk);
      },
    }),
  );
  return new Response(stream, {
    headers: { 'Content-Type': request.headers.get('Content-Type') ?? '' },
  }).formData();
}
