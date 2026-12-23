// Abstraction layer for receipt printing.
// Currently uses browser window.print() with @media print CSS.
// Designed so a local ESC/POS print bridge can be plugged in later without changing UI components.
export function printReceipt() {
  window.print();
}
