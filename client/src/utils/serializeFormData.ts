/**
 * Serializes a form's data into a comparable string, leaving out fields that
 * are not user edits (CSRF token, loaded revision, redirect target, comments)
 * and representing files by name, size and type.
 *
 * Used by UnsavedController to detect edits, and by AutosaveController to
 * record which data an autosave request actually sent.
 */
export function serializeFormData(form: HTMLFormElement): string {
  const exclude = [
    'csrfmiddlewaretoken',
    'loaded_revision_id',
    'loaded_revision_created_at',
    'next',
  ];

  const formData = new FormData(form);
  exclude.forEach((key) => formData.delete(key));

  // Replace File objects with a comparable representation
  // and remove comment form data as it's handled separately
  for (const key of [...formData.keys()]) {
    if (key.startsWith('comments-')) {
      formData.delete(key);
    } else if (formData.get(key) instanceof File) {
      // Use getAll to handle multi-file inputs
      const files = formData.getAll(key).flatMap((file) => [
        ['name', (file as File).name],
        ['size', `${(file as File).size}`],
        ['type', (file as File).type],
      ]);
      formData.set(key, new URLSearchParams(files).toString());
    }
  }

  // Convert FormData to string for comparison, using URLSearchParams
  // instead of JSON.stringify() to handle multi-valued fields.
  return new URLSearchParams(
    // FormData may contain File objects, but we've converted them above.
    // https://github.com/microsoft/TypeScript/issues/30584
    formData as unknown as Record<string, string>,
  ).toString();
}
