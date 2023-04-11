// HTMLDialogElement methods are missing from lib.dom in TypeScript 4.6.
interface HTMLDialogElement {
  open: boolean;
  returnValue: string;
  close(returnValue?: string): void;
  show(): void;
  showModal(): void;
}
