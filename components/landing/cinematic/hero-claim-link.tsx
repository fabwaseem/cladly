"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { buildSignupHref, normalizePendingUsername } from "@/lib/auth/pending-username";

export function HeroClaimLink() {
  const router = useRouter();
  const [username, setUsername] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildSignupHref(username));
  }

  return (
    <form className="cinema-hero-claim" onSubmit={handleSubmit}>
      <div className="cinema-hero-claim__shell">
        <label className="cinema-hero-claim__field" htmlFor="hero-username">
          <span className="cinema-hero-claim__prefix">cladly.bio/</span>
          <input
            id="hero-username"
            type="text"
            name="username"
            value={username}
            onChange={(event) =>
              setUsername(normalizePendingUsername(event.target.value))
            }
            placeholder="yourname"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="cinema-hero-claim__input"
          />
        </label>

        <button type="submit" className="cinema-hero-claim__btn">
          Get started for free
        </button>
      </div>
    </form>
  );
}
