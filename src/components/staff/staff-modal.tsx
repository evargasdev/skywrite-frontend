"use client";

import type { ReactNode } from "react";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "flowbite-react";
import { ui } from "@/lib/ui";

export function StaffModal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Modal
      className={ui("staff-modal-overlay")}
      dismissible
      onClose={onClose}
      show={open}
      size="lg"
    >
      <ModalHeader className="border-b border-line px-4 py-4 font-mono text-sm font-medium uppercase tracking-wide text-ink">
        {title}
      </ModalHeader>
      <ModalBody className="min-h-0 overflow-y-auto p-4 text-ink">
        <div className={ui("staff-modal-content")}>{children}</div>
      </ModalBody>
      {footer && (
        <ModalFooter className={ui("staff-modal-footer", "[&_button]:min-h-11 [&_button]:rounded-[2px] [&_button]:font-mono [&_button]:text-xs [&_button:last-child]:border-line [&_button:last-child]:bg-white [&_button:last-child]:text-ink [&_button:last-child:hover]:border-ink [&_button:last-child:hover]:bg-subtle")}>
          {footer}
        </ModalFooter>
      )}
    </Modal>
  );
}
