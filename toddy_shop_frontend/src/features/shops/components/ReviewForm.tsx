"use client";

import { useState } from "react";
import { submitReview } from "@/lib/api/client";
import type { FieldErrors } from "@/lib/api/types";
import { cn } from "@/lib/utils";

type State = { kind: "idle" } | { kind: "submitting" } | { kind: "done" } | { kind: "error"; errors: FieldErrors };

function firstError(errors: FieldErrors, field: string) {
    const value = errors[field];
    return Array.isArray(value) ? value[0] : value;
}

export function ReviewForm({ slug }: { slug: string }) {
    const [name, setName] = useState("");
    const [rating, setRating] = useState(0);
    const [body, setBody] = useState("");
    const [state, setState] = useState<State>({ kind: "idle" });

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (rating === 0) {
            setState({ kind: "error", errors: { rating: ["Please choose a rating."] } });
            return;
        }
        setState({ kind: "submitting" });
        try {
            const result = await submitReview(slug, { reviewer_name: name.trim(), rating, body: body.trim() });
            if (result.ok) {
                setState({ kind: "done" });
            } else if (result.status === 429) {
                setState({
                    kind: "error",
                    errors: { detail: "You've sent several reviews recently. Please try again later." },
                });
            } else {
                setState({ kind: "error", errors: result.errors });
            }
        } catch {
            setState({ kind: "error", errors: { detail: "Something went wrong. Please try again." } });
        }
    }

    if (state.kind === "done") {
        return (
            <div className="bg-green-50 border border-green-200 text-green-800 rounded-2xl p-6 mt-6" role="status">
                <p className="font-bold mb-1">Thank you for your review!</p>
                <p className="text-sm">It will appear here once our moderators have checked it.</p>
            </div>
        );
    }

    const errors = state.kind === "error" ? state.errors : {};
    const inputClass =
        "w-full rounded-xl border border-tertiary-fixed bg-white px-4 py-3 text-sm text-stone-800 outline-none focus:border-primary";

    return (
        <form
            id="write-review"
            onSubmit={onSubmit}
            className="bg-surface-container-low rounded-2xl p-6 mt-6 space-y-4"
            noValidate
        >
            <h3 className="font-[family-name:var(--font-heading)] text-xl text-primary font-semibold">
                Write a review
            </h3>

            <div>
                <label htmlFor="reviewer_name" className="block text-sm font-bold text-stone-700 mb-1">
                    Your name
                </label>
                <input
                    id="reviewer_name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    required
                    className={inputClass}
                />
                {firstError(errors, "reviewer_name") && (
                    <p className="text-red-600 text-xs mt-1">{firstError(errors, "reviewer_name")}</p>
                )}
            </div>

            <fieldset>
                <legend className="block text-sm font-bold text-stone-700 mb-1">Rating</legend>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setRating(value)}
                            aria-label={`${value} star${value === 1 ? "" : "s"}`}
                            aria-pressed={rating === value}
                            className={cn(
                                "text-3xl leading-none transition-colors",
                                value <= rating ? "text-secondary" : "text-stone-300 hover:text-secondary/60",
                            )}
                        >
                            ★
                        </button>
                    ))}
                </div>
                {firstError(errors, "rating") && (
                    <p className="text-red-600 text-xs mt-1">{firstError(errors, "rating")}</p>
                )}
            </fieldset>

            <div>
                <label htmlFor="review_body" className="block text-sm font-bold text-stone-700 mb-1">
                    Your experience
                </label>
                <textarea
                    id="review_body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    maxLength={2000}
                    rows={4}
                    required
                    className={inputClass}
                />
                {firstError(errors, "body") && (
                    <p className="text-red-600 text-xs mt-1">{firstError(errors, "body")}</p>
                )}
            </div>

            {firstError(errors, "detail") && (
                <p className="text-red-600 text-sm" role="alert">
                    {firstError(errors, "detail")}
                </p>
            )}

            <button
                type="submit"
                disabled={state.kind === "submitting"}
                className="bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
                {state.kind === "submitting" ? "Sending…" : "Submit review"}
            </button>
            <p className="text-stone-500 text-xs">Reviews are checked by a moderator before they are published.</p>
        </form>
    );
}
