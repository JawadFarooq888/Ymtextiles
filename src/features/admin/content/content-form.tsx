"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, RotateCcwIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Field, errorProps } from "@/features/admin/components/field";
import { ImageUploadField } from "@/features/admin/components/image-upload-field";
import { VideoUploadField } from "@/features/admin/components/video-upload-field";
import { saveContentAction } from "@/features/admin/content/actions";
import {
  CONTENT_GROUPS,
  type CardItem,
  type ContentGroup,
  type ContentValue,
  type GroupId,
  type NavItem,
} from "@/features/content/site-content";

type Values = Record<string, ContentValue>;

export function ContentForm({ groupId, initial }: { groupId: GroupId; initial: Values }) {
  const group: ContentGroup = CONTENT_GROUPS[groupId];
  const [values, setValues] = useState<Values>(initial);
  const [saved, setSaved] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  const set = (key: string, value: ContentValue) => setValues((v) => ({ ...v, [key]: value }));

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await saveContentAction(groupId, values);
      if (result.ok) {
        setErrors({});
        setSaved(values);
        toast.success("Saved. The website now shows your changes.");
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      <div className="grid gap-5 rounded-2xl border bg-card p-4 md:p-6">
        {Object.entries(group.fields).map(([key, field]) => {
          const id = `content-${key}`;
          const error = errors[key]?.[0];
          const value = values[key];
          const changed = JSON.stringify(value) !== JSON.stringify(field.default);
          const reset = changed ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-self-start"
              onClick={() => set(key, field.default)}
            >
              <RotateCcwIcon /> Reset to default
              <span className="sr-only">: {field.label}</span>
            </Button>
          ) : null;

          if (field.type === "toggle") {
            return (
              <div
                key={key}
                className="flex min-h-11 items-center justify-between gap-3 rounded-xl border p-3"
              >
                <div>
                  <label htmlFor={id} className="text-sm font-medium text-brand-ink">
                    {field.label}
                  </label>
                  {field.hint ? (
                    <p className="text-xs text-muted-foreground">{field.hint}</p>
                  ) : null}
                </div>
                <Switch
                  id={id}
                  checked={value as boolean}
                  onCheckedChange={(next) => set(key, next)}
                />
              </div>
            );
          }

          if (field.type === "links" || field.type === "cards") {
            return (
              <fieldset key={key} className="grid gap-2">
                <legend className="mb-1 text-sm font-medium text-brand-ink">{field.label}</legend>
                {field.hint ? <p className="text-xs text-muted-foreground">{field.hint}</p> : null}
                <ListEditor
                  kind={field.type}
                  label={field.label}
                  items={value as (NavItem | CardItem)[]}
                  onChange={(items) => set(key, items as NavItem[] | CardItem[])}
                />
                {error ? (
                  <p role="alert" className="text-xs text-destructive">
                    {error}
                  </p>
                ) : null}
                {reset}
              </fieldset>
            );
          }

          return (
            <div key={key} className="grid gap-1">
              <Field label={field.label} htmlFor={id} error={error} hint={field.hint}>
                {field.type === "video" ? (
                  <VideoUploadField
                    id={id}
                    value={value as string}
                    onChange={(url) => set(key, url)}
                  />
                ) : field.type === "image" ? (
                  <ImageUploadField
                    id={id}
                    folder="content"
                    value={value as string}
                    onChange={(url) => set(key, url)}
                  />
                ) : field.type === "textarea" ? (
                  <Textarea
                    id={id}
                    rows={3}
                    value={value as string}
                    onChange={(e) => set(key, e.target.value)}
                    {...errorProps(id, error)}
                  />
                ) : (
                  <Input
                    id={id}
                    value={value as string}
                    onChange={(e) => set(key, e.target.value)}
                    {...errorProps(id, error)}
                  />
                )}
              </Field>
              {reset}
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2 border-t bg-background/90 py-3 backdrop-blur">
        <Button asChild variant="ghost">
          <Link href="/admin/content">Back to all sections</Link>
        </Button>
        <Button type="submit" disabled={pending || !dirty}>
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

const COLUMNS = {
  links: [
    { key: "label", label: "Words" },
    { key: "href", label: "Link" },
  ],
  cards: [
    { key: "title", label: "Title" },
    { key: "text", label: "Text" },
    { key: "button", label: "Button" },
    { key: "href", label: "Link" },
  ],
} as const;

/** Rows of links or cards that can be added, removed and moved up or down. */
function ListEditor({
  kind,
  label,
  items,
  onChange,
}: {
  kind: "links" | "cards";
  label: string;
  items: (NavItem | CardItem)[];
  onChange: (items: (NavItem | CardItem)[]) => void;
}) {
  const columns = COLUMNS[kind];
  const blank = () =>
    kind === "links"
      ? { label: "", href: "/" }
      : { title: "", text: "", button: "Read more", href: "/" };

  const move = (from: number, to: number) => {
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onChange(next);
  };

  return (
    <>
      <ol className="grid gap-3">
        {items.map((item, i) => (
          // Rows have no id of their own; every input is controlled, so the position is safe.
          <li key={i} className="grid gap-2 rounded-xl border p-3 md:grid-cols-[1fr_auto]">
            <div className="grid gap-2 sm:grid-cols-2">
              {columns.map((c) => (
                <label key={c.key} className="grid gap-1 text-xs text-muted-foreground">
                  {c.label}
                  <Input
                    aria-label={`${label}, row ${i + 1}: ${c.label}`}
                    value={(item as unknown as Record<string, string>)[c.key] ?? ""}
                    onChange={(e) =>
                      onChange(
                        items.map((x, j) => (j === i ? { ...x, [c.key]: e.target.value } : x)),
                      )
                    }
                  />
                </label>
              ))}
            </div>
            <div className="flex items-start gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Move row ${i + 1} up`}
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
              >
                <ArrowUpIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Move row ${i + 1} down`}
                disabled={i === items.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDownIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove row ${i + 1}`}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
              >
                <Trash2Icon />
              </Button>
            </div>
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="justify-self-start"
        onClick={() => onChange([...items, blank()])}
      >
        <PlusIcon /> Add {kind === "links" ? "link" : "card"}
      </Button>
    </>
  );
}
