"use client";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DateLabel } from "@/components/localized-value";
import { HelpTip } from "@/components/runs/admin-editors";
import {
  codeNameLabel,
  commerceFieldHelp,
  commerceFieldLabel,
  formatMinorUnits,
  unixSecondsToIso,
} from "@/lib/admin-labels";
export type FormSchema = {
  type?: string;
  title?: string;
  properties?: Record<string, FormSchema>;
  items?: FormSchema;
  enum?: unknown[];
  const?: unknown;
  anyOf?: FormSchema[];
  oneOf?: FormSchema[];
  required?: string[];
  additionalProperties?: unknown;
  $ref?: string;
  format?: string;
  default?: unknown;
  minimum?: number;
  exclusiveMinimum?: number;
  maximum?: number;
};
export function initialValue(schema: FormSchema): unknown {
  if (schema.default !== undefined) return schema.default;
  if (schema.const !== undefined) return schema.const;
  const union = schema.oneOf ?? schema.anyOf;
  if (union)
    return initialValue(union.find((v) => v.type === "null") ?? union[0]);
  if (schema.enum) return schema.enum[0];
  if (schema.type === "object")
    return Object.fromEntries(
      Object.entries(schema.properties ?? {}).map(([key, value]) => [
        key,
        initialValue(value),
      ]),
    );
  if (schema.type === "array") return [];
  if (schema.type === "boolean") return false;
  if (schema.type === "null") return null;
  if (schema.type === "number" || schema.type === "integer")
    return (
      schema.minimum ??
      (schema.exclusiveMinimum !== undefined ? schema.exclusiveMinimum + 1 : 0)
    );
  return "";
}
// Read-only text beside a raw stored number; the stored value never changes.
function companion(key: string, object: Record<string, unknown>) {
  if (key === "amountMinor")
    return formatMinorUnits(object[key], object.currency);
  if (key === "expiresAt") {
    const iso = unixSecondsToIso(object[key]);
    return (
      iso && (
        <>
          <DateLabel value={iso} utc /> UTC
        </>
      )
    );
  }
}
/** Convert a number-field input string to a number, keeping an empty box blank so typing does not prepend 0. */
export function parseSchemaNumber(raw: string): number | "" {
  return raw === "" ? "" : Number(raw);
}
function SchemaNumberInput({
  value,
  onChange,
  ...props
}: Omit<ComponentProps<typeof Input>, "type" | "value" | "onChange"> & {
  value: unknown;
  onChange: (value: number | "") => void;
}) {
  // Keep local text so half-typed decimals (such as "12.0") are preserved while typing.
  const [text, setText] = useState(
    typeof value === "number" || typeof value === "string" ? String(value) : "",
  );
  const empty = value === "" || value === undefined || value === null;
  const shown = empty
    ? ""
    : text !== "" && Number(text) === value
      ? text
      : String(value);
  return (
    <Input
      {...props}
      type="number"
      value={shown}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw);
        const parsed = parseSchemaNumber(raw);
        if (parsed === "" || !Number.isNaN(parsed)) onChange(parsed);
      }}
    />
  );
}
export function SchemaFields({
  schema,
  value,
  onChange,
  label,
  title,
  note,
  describe = true,
  disabled = false,
  required = true,
}: {
  schema: FormSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  /** Property name; looked up in the commerce label and help maps. */
  label: string;
  /** Visible text that replaces the label lookup (array items). */
  title?: string;
  /** Read-only companion shown under the input, e.g. the major-unit amount. */
  note?: ReactNode;
  /** False for extension product fields, whose names the maps do not describe. */
  describe?: boolean;
  disabled?: boolean;
  /** Whether a scalar number box must be filled before saving. */
  required?: boolean;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const text =
    title ?? (describe ? commerceFieldLabel(label) : codeNameLabel(label));
  const help =
    title === undefined && describe ? commerceFieldHelp(label) : undefined;
  const helpTip = help && <HelpTip label={text}>{help}</HelpTip>;
  const noteText = note && (
    <p id={noteId} className="text-sm text-muted-foreground">
      = {note}
    </p>
  );
  const child = { describe, disabled };
  const choices = schema.oneOf ?? schema.anyOf;
  if (choices) {
    const selected = Math.max(
      0,
      choices.findIndex((c) =>
        c.type === "null"
          ? value === null
          : c.properties?.kind?.const !== undefined
            ? (value as { kind?: unknown })?.kind === c.properties.kind.const
            : c.type === typeof value ||
              (c.type === "object" &&
                value !== null &&
                typeof value === "object"),
      ),
    );
    // Help is shown once, by the chosen variant below.
    return (
      <fieldset disabled={disabled} className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{text}</legend>
        <FieldLabel htmlFor={id}>Kind</FieldLabel>
        <select
          id={id}
          className="h-10 w-full rounded-md border bg-background px-3"
          value={selected}
          onChange={(e) =>
            onChange(initialValue(choices[Number(e.target.value)]))
          }
        >
          {choices.map((c, i) => (
            <option key={i} value={i}>
              {String(
                c.properties?.kind?.const ??
                  (c.type === "null"
                    ? "None / no expiry"
                    : (c.type ?? "Value")),
              )}
            </option>
          ))}
        </select>
        <SchemaFields
          schema={choices[selected]}
          value={value}
          onChange={onChange}
          label={label}
          title={title}
          note={note}
          {...child}
        />
      </fieldset>
    );
  }
  if (schema.const !== undefined || schema.type === "null")
    return (
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <p>
          {text}: {String(schema.const ?? "None")}
        </p>
        {helpTip}
      </div>
    );
  if (schema.type === "object" && schema.properties) {
    const object =
      value && typeof value === "object"
        ? (value as Record<string, unknown>)
        : {};
    return (
      <fieldset
        disabled={disabled}
        className="grid gap-3 rounded-lg border p-3"
      >
        <legend className="flex items-center gap-1 px-1 text-sm font-medium">
          {text}
          {helpTip}
        </legend>
        {Object.entries(schema.properties).map(([key, item]) => (
          <SchemaFields
            key={key}
            schema={item}
            value={object[key]}
            label={key}
            note={describe ? companion(key, object) : undefined}
            required={schema.required ? schema.required.includes(key) : true}
            {...child}
            onChange={(next) => onChange({ ...object, [key]: next })}
          />
        ))}
      </fieldset>
    );
  }
  if (schema.type === "array" && schema.items) {
    const items = Array.isArray(value) ? value : [];
    return (
      <fieldset disabled={disabled} className="space-y-3 rounded-lg border p-3">
        <legend className="flex items-center gap-1 px-1 text-sm font-medium">
          {text}
          {helpTip}
        </legend>
        {items.map((item, index) => (
          <div className="space-y-2" key={index}>
            <SchemaFields
              schema={schema.items!}
              value={item}
              label={label}
              title={`${text} ${index + 1}`}
              {...child}
              onChange={(next) =>
                onChange(items.map((old, i) => (i === index ? next : old)))
              }
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              Remove {index + 1}
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange([...items, initialValue(schema.items!)])}
        >
          Add {text}
        </Button>
      </fieldset>
    );
  }
  const labelRow = (suffix = "") => (
    <div className="flex items-center gap-1">
      <FieldLabel htmlFor={id}>
        {text}
        {suffix}
      </FieldLabel>
      {helpTip}
    </div>
  );
  if (!schema.type || schema.type === "object" || schema.$ref)
    return (
      <div className="space-y-2">
        {labelRow(" (JSON)")}
        <Textarea
          id={id}
          disabled={disabled}
          key={JSON.stringify(value)}
          defaultValue={JSON.stringify(value ?? {}, null, 2)}
          onBlur={(e) => {
            try {
              onChange(JSON.parse(e.target.value));
              e.target.setCustomValidity("");
            } catch {
              e.target.setCustomValidity("Enter valid JSON.");
              e.target.reportValidity();
            }
          }}
        />
      </div>
    );
  if (schema.enum)
    return (
      <div className="space-y-2">
        {labelRow()}
        <select
          id={id}
          disabled={disabled}
          className="h-10 w-full rounded-md border bg-background px-3"
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        >
          {schema.enum.map((v) => (
            <option key={String(v)} value={String(v)}>
              {String(v)}
            </option>
          ))}
        </select>
      </div>
    );
  if (schema.type === "boolean")
    return (
      <div className="flex items-center gap-1">
        <FieldLabel className="flex items-center gap-2" htmlFor={id}>
          <input
            id={id}
            type="checkbox"
            disabled={disabled}
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
          />
          {text}
        </FieldLabel>
        {helpTip}
      </div>
    );
  const isNumber = schema.type === "integer" || schema.type === "number";
  return (
    <div className="space-y-2">
      {labelRow()}
      {isNumber ? (
        <SchemaNumberInput
          id={id}
          disabled={disabled}
          required={required}
          aria-describedby={noteText ? noteId : undefined}
          min={
            schema.minimum ??
            (schema.exclusiveMinimum !== undefined
              ? schema.exclusiveMinimum + 1
              : undefined)
          }
          max={schema.maximum}
          step={schema.type === "integer" ? 1 : "any"}
          value={value}
          onChange={onChange}
        />
      ) : (
        <Input
          id={id}
          disabled={disabled}
          aria-describedby={noteText ? noteId : undefined}
          type="text"
          value={
            typeof value === "string" || typeof value === "number" ? value : ""
          }
          placeholder={
            schema.format === "date-time" ? "2026-11-04T00:00:00Z" : undefined
          }
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {noteText}
    </div>
  );
}
