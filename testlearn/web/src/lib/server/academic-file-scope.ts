import 'server-only';
import { ApiError } from '@/lib/api/errors';
import { boundedMultipartForm } from './bounded-multipart';
import type { components } from '@/generated/api/schema';
type S = components['schemas'];
export function academicFileScope(
  ref: S['AcademicClassRefDto'] | null | undefined,
  organizationId: string | null,
) {
  if (ref?.kind === 'PersonalClass') return { organizationId: null, personalClassId: ref.classId };
  if (!organizationId) throw new ApiError(403);
  return { organizationId, personalClassId: undefined };
}
/** Rebuild the independent-class multipart envelope from the authorized resource,
 * never a caller-selected class. The same streaming/session guards apply upstream. */
export async function independentUploadForm(request: Request, classId: string) {
  const form = await boundedMultipartForm(request, 10485760 + 65536);
  const file = form.get('File');
  if (!file || typeof file === 'string' || !file.size || file.size > 10485760)
    throw new ApiError(400);
  if (form.get('PersonalClassId') !== classId) throw new ApiError(403);
  const result = new FormData();
  result.set('File', file);
  result.set('PersonalClassId', classId);
  return result;
}
