"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Modal,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import {
  formatSuspendDuration,
  suspendDurationToSeconds,
  type SuspendDurationUnit,
} from "@/lib/admin/suspend-duration";

type SuspendUserModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName: string;
  loading?: boolean;
  onConfirm: (payload: {
    banExpiresIn: number;
    banReason?: string;
  }) => Promise<void>;
};

export function SuspendUserModal({
  open,
  onOpenChange,
  userName,
  loading = false,
  onConfirm,
}: SuspendUserModalProps) {
  const [amount, setAmount] = useState("7");
  const [unit, setUnit] = useState<SuspendDurationUnit>("days");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setAmount("7");
    setUnit("days");
    setReason("");
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Enter a valid duration.");
      return;
    }

    const banExpiresIn = suspendDurationToSeconds(parsedAmount, unit);
    if (banExpiresIn < 60 * 60) {
      setError("Suspension must be at least 1 hour.");
      return;
    }

    try {
      await onConfirm({
        banExpiresIn,
        banReason: reason.trim() || "Account suspended",
      });
      reset();
      onOpenChange(false);
    } catch {
      // Parent shows toast; keep modal open for correction.
    }
  }

  const previewAmount = Number(amount);
  const durationPreview =
    Number.isFinite(previewAmount) && previewAmount > 0
      ? formatSuspendDuration(Math.round(previewAmount), unit)
      : null;

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <ModalContent>
        <form onSubmit={(event) => void handleSubmit(event)}>
          <ModalHeader>
            <ModalTitle>Suspend {userName}</ModalTitle>
            <p className="text-sm text-clad-ink-muted">
              The user won&apos;t be able to sign in until the suspension ends.
              Their sessions will be revoked immediately.
            </p>
          </ModalHeader>

          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="suspend-amount" className="text-sm font-medium text-clad-ink">
                  Duration
                </label>
                <Input
                  id="suspend-amount"
                  type="number"
                  min={1}
                  step={1}
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="suspend-unit" className="text-sm font-medium text-clad-ink">
                  Unit
                </label>
                <Select
                  id="suspend-unit"
                  value={unit}
                  onChange={(event) =>
                    setUnit(event.target.value as SuspendDurationUnit)
                  }
                  disabled={loading}
                >
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                </Select>
              </div>
            </div>

            {durationPreview ? (
              <p className="text-sm text-clad-ink-muted">
                Suspends for <span className="font-medium text-clad-ink">{durationPreview}</span>.
              </p>
            ) : null}

            <div className="space-y-1.5">
              <label htmlFor="suspend-reason" className="text-sm font-medium text-clad-ink">
                Reason <span className="font-normal text-clad-ink-muted">(optional)</span>
              </label>
              <Input
                id="suspend-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Account suspended"
                disabled={loading}
              />
            </div>

            {error ? (
              <p className="text-sm text-clad-error">{error}</p>
            ) : null}
          </div>

          <ModalFooter>
            <Button
              type="button"
              variant="ghost"
              disabled={loading}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Suspending…" : "Suspend account"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
