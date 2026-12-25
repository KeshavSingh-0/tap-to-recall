import { profile } from "@/config";
import CaptureForm from "./capture-form";

export default function Home() {
  return (
    <main>
      <h1>{profile.name}</h1>
      <p className="tagline">{profile.tagline}</p>
      <p className="bio">{profile.bio}</p>

      <div className="links">
        {profile.links.map((link) => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        ))}
      </div>

      <CaptureForm />

      <footer>tap-to-recall</footer>
    </main>
  );
}
