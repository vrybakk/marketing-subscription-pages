/**
 * Utility to handle multiple service calls with graceful error handling
 * @param services - Service calls (promises) as rest parameters
 * @param successMessage - Message to return on success
 * @returns Promise<ApiResponse>
 */
export const handleMultipleServices = async <T extends readonly Promise<unknown>[]>(
  services: T,
  successMessage: string
): Promise<{ success: boolean; message: string }> => {
  const results = await Promise.allSettled(services);

  const anySuccess = results.some((result) => result.status === 'fulfilled');

  if (anySuccess) {
    return {
      success: true,
      message: successMessage,
    };
  }

  throw new Error('All services failed');
};
