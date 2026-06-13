"use client";

import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  getGroupedProfessionOptions,
  OTHER_PROFESSION_ID,
  type ProfessionId,
} from "@/lib/professions";

type ProfessionFieldProps = {
  profession: ProfessionId | "";
  professionOther: string;
  onProfessionChange: (value: ProfessionId | "") => void;
  onProfessionOtherChange: (value: string) => void;
  disabled?: boolean;
  optional?: boolean;
  professionId?: string;
  otherId?: string;
};

export function ProfessionField({
  profession,
  professionOther,
  onProfessionChange,
  onProfessionOtherChange,
  disabled,
  optional = false,
  professionId = "profession",
  otherId = "profession-other",
}: ProfessionFieldProps) {
  const showOther = profession === OTHER_PROFESSION_ID;
  const groups = getGroupedProfessionOptions();

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <label htmlFor={professionId} className="text-sm font-medium text-clad-ink">
          Profession{" "}
          {optional ? (
            <span className="text-clad-ink-muted">(optional)</span>
          ) : null}
        </label>
        <Select
          id={professionId}
          value={profession}
          disabled={disabled}
          onChange={(event) =>
            onProfessionChange(event.target.value as ProfessionId | "")
          }
        >
          <option value="" disabled={!optional}>
            {optional ? "Skip for now" : "Choose your profession"}
          </option>
          {groups.map((group) => (
            <optgroup key={group.id} label={group.label}>
              {group.options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </div>

      {showOther ? (
        <div className="space-y-2">
          <label htmlFor={otherId} className="text-sm font-medium text-clad-ink">
            Your profession
          </label>
          <Input
            id={otherId}
            value={professionOther}
            disabled={disabled}
            onChange={(event) => onProfessionOtherChange(event.target.value)}
            placeholder="e.g. Real estate agent"
            maxLength={50}
          />
        </div>
      ) : null}
    </div>
  );
}
