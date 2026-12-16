import { useState } from "react";
import type { PostRecord } from "../upload";

interface EvidencePostCardProps {
  post: PostRecord;
}

export function EvidencePostCard({
  post
}: EvidencePostCardProps) {
  const [verified, setVerified] = useState(false);

  return (
    <article className="evidence-card">
      <div className="evidence-header">
        <strong>{post.authorUid}</strong>

        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleString()}
        </time>
      </div>

      <img
        className="evidence-image"
        src={post.mediaUrl}
        alt={post.caption || "Uploaded evidence image"}
        loading="lazy"
      />

      <p className="evidence-caption">
        {post.caption}
      </p>

      <button
        type="button"
        className="verify-button"
        aria-pressed={verified}
        aria-label={`Verify Evidence: ${post.caption || post._id}`}
        onClick={() => setVerified(previous => !previous)}
      >
        Verify Evidence
      </button>

      {verified && (
        <p role="status">
          Marked for review (local only).
        </p>
      )}
    </article>
  );
}
