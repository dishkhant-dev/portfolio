"use client";

export function PrintButton() {
  return (
    <button type="button" className="button" onClick={() => print()}>
      Save as PDF
    </button>
  );
}
