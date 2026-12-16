"use client";

import Link from "next/link";

import { useActionState, useEffect, useState, useTransition, type ReactNode } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  CirclePlus,
  EyeOff,
  ImageUp,
  LogOut,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { isImageSlot, placementDefaults, type ImageSlot } from "@/lib/media";
import { baseContent } from "@/lib/content";
import type { Publication } from "@/lib/content-store";
import {
  editorSections,
  fixedField,
  flexibleList,
  listItemTemplate,
  getField,
  hiddenField,
  labelFor,
  labelForPath,
  type EditorValue,
  type FieldPath,
} from "@/lib/editor-fields";
import { publishEdits, signIn, signOut, uploadImage } from "./actions";
import styles from "./admin.module.css";

export function SignIn() {
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <main className={styles.login}>
      <div className={styles.kicker}>Noshad Group</div>
      <h1>Website admin</h1>
      <form action={action}>
        <label className={styles.field}>
          Access key
          <input
            name="key"
            type="password"
            autoComplete="current-password"
            required
            maxLength={64}
          />
        </label>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <button type="submit" className={styles.primary} disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <Link href="/">Back to the website</Link>
    </main>
  );
}

type Change = (path: FieldPath, value: EditorValue) => void;

/**
 * Shrink big photos in the browser before upload (max 2400px wide, WebP), so
 * phone pictures stay well under the upload limit. The server re-encodes
 * everything anyway; if the browser can't decode the file, send it as is.
 */
async function prepare(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.92));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

function ImageField({
  path,
  label,
  value,
  change,
}: {
  path: FieldPath;
  label: string;
  value: ImageSlot;
  change: Change;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const key = path.join(".");
  const standard =
    placementDefaults[key] ?? (path[0] === "media" && path[1] === "library" ? String(path[2]) : "");
  const isLogo = key === "media.logo";
  const portrait = key === "media.ceoPortrait" || path.at(-1) === "photo";
  const update = (next: Partial<ImageSlot>) =>
    change(path, { ...value, ...next } as unknown as EditorValue);

  const preview = value.removed
    ? null
    : value.src
      ? value.src.replace(/-2400\.webp$/, "-640.webp")
      : isLogo
        ? "/copper/noshad-group.png"
        : standard
          ? "/copper/576/" + standard + ".webp"
          : null;
  const state = value.removed
    ? "Removed: nothing is shown here on the website."
    : value.src
      ? "Showing your uploaded image."
      : portrait
        ? "No photo yet: initials are shown instead."
        : path[1] === "library" || isLogo
          ? "Showing the original image."
          : "Showing the standard photo for this spot.";

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", await prepare(file), file.name);
      const result = await uploadImage(form);
      if ("error" in result) setError(result.error ?? "The upload failed.");
      else update({ src: result.src, width: result.width, height: result.height, removed: false });
    } catch {
      setError("The upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.image}>
      <div className={styles.imagePreview}>
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary uploads
          <img src={preview} alt="" />
        ) : (
          <span>{value.removed ? "Removed from the website" : "No image"}</span>
        )}
      </div>
      <div>
        <div className={styles.imageTitle}>{label}</div>
        <p className={styles.imageState} role="status">
          {busy ? "Uploading…" : state}
        </p>
        <div className={styles.imageActions}>
          <label className={styles.secondary} aria-disabled={busy}>
            <ImageUp size={16} aria-hidden />
            {value.src ? "Replace image" : "Upload new image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={busy}
              onChange={(e) => {
                void upload(e.currentTarget.files?.[0]);
                e.currentTarget.value = "";
              }}
            />
          </label>
          {value.removed ? (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => update({ removed: false })}
            >
              <RotateCcw size={16} aria-hidden /> Show again
            </button>
          ) : (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => update({ removed: true })}
            >
              <EyeOff size={16} aria-hidden /> Remove from website
            </button>
          )}
          {(value.src || value.removed) && (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => update({ src: "", width: 0, height: 0, removed: false })}
            >
              <RotateCcw size={16} aria-hidden /> {portrait ? "Clear photo" : "Use original image"}
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <label className={styles.field}>
          Description (for screen readers and search engines)
          <input
            value={value.alt}
            maxLength={300}
            placeholder="Describe what the image shows"
            onChange={(e) => update({ alt: e.currentTarget.value })}
          />
        </label>
      </div>
    </div>
  );
}

function FieldGroup({
  label,
  children,
  open = false,
}: {
  label: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className={styles.group} open={open || undefined}>
      <summary>
        {label}
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div className={styles.fields}>{children}</div>
    </details>
  );
}

function Fields({
  path,
  label,
  value,
  change,
  depth = 0,
}: {
  path: FieldPath;
  label: string;
  value: EditorValue;
  change: Change;
  depth?: number;
}) {
  const key = String(path.at(-1));
  if (value === null || hiddenField(key, path)) return null;
  if (isImageSlot(value))
    return <ImageField path={path} label={label} value={value} change={change} />;
  const nested = (item: EditorValue, field: number | string) => (
    <Fields
      key={field}
      path={[...path, field]}
      label={labelForPath([...path, field])}
      value={item}
      change={change}
      depth={depth + 1}
    />
  );

  if (Array.isArray(value)) {
    const template = getField(baseContent as unknown as EditorValue, path) as EditorValue[];
    const flexible = flexibleList(path, template);
    const item = listItemTemplate(path, template);
    const add = () =>
      change(path, [...value, typeof item === "object" ? structuredClone(item) : ""]);
    return (
      <FieldGroup label={label + " · " + value.length}>
        {value.map((item, index) => {
          const name =
            item && typeof item === "object" && !Array.isArray(item)
              ? String(item.name ?? item.title ?? item.label ?? item.year ?? labelFor(index))
              : labelFor(index);
          return (
            <div className={styles.entry} key={index}>
              {item !== null && typeof item === "object" ? (
                <FieldGroup label={name}>
                  {Object.entries(item).map(([field, child]) => (
                    <Fields
                      key={field}
                      path={[...path, index, field]}
                      label={labelFor(field)}
                      value={child}
                      change={change}
                      depth={depth + 1}
                    />
                  ))}
                </FieldGroup>
              ) : (
                nested(item, index)
              )}
              {flexible && (
                <button
                  className={styles.iconButton}
                  type="button"
                  aria-label={"Remove " + name}
                  onClick={() =>
                    change(
                      path,
                      value.filter((_, position) => position !== index),
                    )
                  }
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          );
        })}
        {flexible && (
          <button
            type="button"
            className={styles.secondary}
            disabled={value.length >= 80}
            onClick={add}
          >
            <CirclePlus size={16} /> Add item
          </button>
        )}
      </FieldGroup>
    );
  }

  if (typeof value === "object") {
    return (
      <FieldGroup label={label} open={depth === 0}>
        {Object.entries(value).map(([field, item]) => nested(item, field))}
      </FieldGroup>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => change(path, e.currentTarget.checked)}
        />
        {label}
      </label>
    );
  }

  const long =
    typeof value === "string" &&
    (value.length > 100 ||
      /body|lead|overview|rewrite|description|summary|paragraph|buyerGuide/i.test(key));
  return (
    <label className={styles.field}>
      {label}
      {long ? (
        <textarea
          value={value as string}
          rows={4}
          maxLength={12000}
          onChange={(e) => change(path, e.currentTarget.value)}
        />
      ) : (
        <input
          value={value}
          readOnly={fixedField(key)}
          type={typeof value === "number" ? "number" : "text"}
          step="any"
          onChange={(e) =>
            change(
              path,
              typeof value === "number" ? e.currentTarget.valueAsNumber : e.currentTarget.value,
            )
          }
        />
      )}
    </label>
  );
}

export function ContentEditor({ publication }: { publication: Publication }) {
  const [sectionNumber, setSection] = useState(0);
  const [content, setContent] = useState<EditorValue>(
    publication.content as unknown as EditorValue,
  );
  const [revision, setRevision] = useState(publication.revision);
  const [saved, setSaved] = useState(content);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [pending, startTransition] = useTransition();
  const dirty = content !== saved;

  useEffect(() => {
    if (!dirty) return;
    const protect = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [dirty]);

  const change: Change = (path, value) => {
    setNotice(undefined);
    setContent((previous) => {
      const next = structuredClone(previous);
      const parent = getField(next, path.slice(0, -1)) as Record<string, EditorValue>;
      parent[String(path.at(-1))] = value;
      return next;
    });
  };

  const section = editorSections[sectionNumber];
  function publish() {
    const snapshot = content;
    startTransition(async () => {
      try {
        const result = await publishEdits(snapshot, revision);
        if ("error" in result) {
          setNotice({ text: result.error ?? "Publishing failed.", error: true });
          return;
        }
        setSaved(snapshot);
        setRevision(result.revision);
        setNotice({ text: "Published to the website." });
      } catch {
        setNotice({
          text: "The connection was interrupted. Check the website before retrying.",
          error: true,
        });
      }
    });
  }

  return (
    <div className={styles.dashboard}>
      <aside className={styles.sidebar}>
        <div className={styles.kicker}>Noshad Group</div>
        <div className={styles.brand}>Website admin</div>
        <nav aria-label="Content sections">
          {editorSections.map(({ label }, index) => (
            <button
              type="button"
              aria-current={sectionNumber === index ? "true" : undefined}
              key={label}
              onClick={() => setSection(index)}
            >
              {label}
            </button>
          ))}
        </nav>
        <form
          action={signOut}
          onSubmit={(event) => {
            if (dirty && !window.confirm("Sign out and discard unpublished edits?"))
              event.preventDefault();
          }}
        >
          <button type="submit" className={styles.secondary}>
            <LogOut size={16} /> Sign out
          </button>
        </form>
      </aside>
      <main className={styles.workspace}>
        <div className={styles.toolbar}>
          <div>
            <h1>{section.label}</h1>
            <a href={section.href} target="_blank" rel="noreferrer">
              View live page <ArrowUpRight size={15} />
            </a>
          </div>
          <div className={styles.publish}>
            <span className={notice?.error ? styles.error : styles.status} role="status">
              {notice?.text ?? (dirty ? "Unpublished edits" : "All changes published")}
            </span>
            <button
              type="button"
              className={styles.primary}
              disabled={!dirty || pending}
              onClick={publish}
            >
              <Save size={16} /> {pending ? "Publishing…" : "Publish changes"}
            </button>
          </div>
        </div>
        {"note" in section && section.note && <p className={styles.note}>{section.note}</p>}
        <div className={styles.panels} key={sectionNumber}>
          {section.groups.map((path) => (
            <Fields
              key={path.join(".")}
              path={path}
              label={labelForPath(path)}
              value={getField(content, path)}
              change={change}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
