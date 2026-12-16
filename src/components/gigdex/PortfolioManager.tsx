import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowUpRight, ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PortfolioProject } from "@/lib/auth-slice";
import { compressImageUpload } from "@/lib/image-upload";
import {
  addPortfolioProject,
  updatePortfolioProject,
  deletePortfolioProject,
} from "@/data/apiCalls/profile";
import { showApiError } from "@/data/apiCalls/errors";
import { toast } from "sonner";

type PortfolioManagerProps = { projects: PortfolioProject[] };

export function PortfolioManager({ projects }: PortfolioManagerProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tools, setTools] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  const beginProject = (project?: PortfolioProject) => {
    setEditorOpen(true);
    setEditing(project ?? null);
    setTitle(project?.title ?? "");
    setDescription(project?.description ?? "");
    setTools(project?.tools.join(", ") ?? "");
    setImageDataUrl(project?.imageDataUrl ?? "");
    setFeedback("");
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditing(null);
    setTitle("");
    setDescription("");
    setTools("");
    setImageDataUrl("");
    setImageFile(null);
    setFeedback("");
  };

  const handleImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setImageFile(file);
      setImageDataUrl(await compressImageUpload(file, 1200));
      setFeedback("");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not load that image.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (title.trim().length < 3 || !imageDataUrl) {
      setFeedback("Add a project title, a more detailed short description, and a project image.");
      return;
    }

    setSaving(true);
    try {
      const projectData = {
        title: title.trim(),
        description: description.trim(),
        tools: tools
          .split(",")
          .map((tool) => tool.trim())
          .filter(Boolean)
          .slice(0, 8),
      };
      if (editing) {
        await updatePortfolioProject(editing.id, {
          ...projectData,
          ...(imageFile ? { image: imageFile } : {}),
        });
        toast.success("Portfolio project updated.");
      } else {
        if (!imageFile) {
          setFeedback("Choose a project image.");
          return;
        }
        await addPortfolioProject({ image: imageFile, ...projectData });
        toast.success("Portfolio project added.");
      }
      window.location.reload();
    } catch (error) {
      setFeedback(showApiError(error, "Could not save portfolio project."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="portfolio-manager">
      <header className="portfolio-manager__head">
        <div>
          <span className="eyebrow">WORK THAT SPEAKS</span>
          <h2>Portfolio projects</h2>
          <p>
            Show examples of your work. Tools are optional and help clients understand your process.
          </p>
        </div>
        {!editing && (
          <Button size="sm" onClick={() => beginProject()}>
            <Plus aria-hidden="true" /> Add project
          </Button>
        )}
      </header>

      {editorOpen ? (
        <form className="portfolio-editor" onSubmit={handleSubmit}>
          <div className="portfolio-editor__top">
            <h3>{editing ? "Edit project" : "New portfolio project"}</h3>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close project editor"
              onClick={closeEditor}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <div className="portfolio-editor__grid">
            <label className="portfolio-upload">
              {imageDataUrl ? (
                <img src={imageDataUrl} alt="Portfolio project preview" />
              ) : (
                <span>
                  <ImagePlus size={23} aria-hidden="true" /> Add a project image
                </span>
              )}
              <input type="file" accept="image/*" onChange={handleImage} />
              <small>JPG, PNG or WebP · up to 8 MB</small>
            </label>
            <div className="portfolio-editor__fields">
              <label className="auth-field">
                <span>Project title</span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Identity for a campus café"
                />
              </label>
              <label className="auth-field">
                <span>Project description</span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  placeholder="What was the goal, what did you create, and what changed for the client?"
                />
              </label>
              <label className="auth-field">
                <span>
                  Tools used <small>Optional · separate with commas</small>
                </span>
                <input
                  value={tools}
                  onChange={(event) => setTools(event.target.value)}
                  placeholder="Figma, Illustrator, Blender"
                />
              </label>
            </div>
          </div>
          {feedback && (
            <p className="auth-feedback" role="alert">
              {feedback}
            </p>
          )}
          <div className="portfolio-editor__actions">
            <Button type="button" variant="outline" onClick={closeEditor}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save changes" : "Add to portfolio"}
            </Button>
          </div>
        </form>
      ) : null}

      {projects.length ? (
        <div className="portfolio-project-grid">
          {projects.map((project) => (
            <article key={project.id} className="portfolio-project">
              <img src={project.image.url} alt={project.title} loading="lazy" />
              <div className="portfolio-project__body">
                <div className="portfolio-project__title">
                  <h3>{project.title}</h3>
                  <div className="portfolio-project__actions">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${project.title}`}
                      onClick={() => beginProject(project)}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      loading={deletingId === project.id}
                      aria-label={`Delete ${project.title}`}
                      onClick={async () => {
                        setDeletingId(project.id);
                        try {
                          await deletePortfolioProject(project.id);
                          toast.success("Portfolio project deleted.");
                          window.location.reload();
                        } catch (error) {
                          showApiError(error, "Could not delete project.");
                          setDeletingId(null);
                        }
                      }}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <p>{project.description}</p>
                {project.tools.length > 0 && (
                  <div className="portfolio-tool-list" aria-label="Tools used">
                    {project.tools.map((tool) => (
                      <span key={tool}>{tool}</span>
                    ))}
                  </div>
                )}
                <span className="portfolio-project__link">
                  GigDex portfolio <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : !editorOpen && projects.length === 0 ? (
        <div className="portfolio-empty">
          <ImagePlus size={21} aria-hidden="true" />
          <strong>Your work belongs here.</strong>
          <span>Add a project with an image, a useful description, and the tools you used.</span>
        </div>
      ) : null}
    </section>
  );
}
