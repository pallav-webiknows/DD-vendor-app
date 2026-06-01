export function shouldOpenOnboardStep1(
  selectedWorkingMode: any[] | null
): boolean {
  return !selectedWorkingMode || selectedWorkingMode.length === 0;
}
