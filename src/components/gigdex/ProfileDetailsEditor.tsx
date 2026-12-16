import { useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compressImageUpload } from "@/lib/image-upload";
import type { StudentAccount } from "@/lib/auth-slice";
import { uploadAvatar } from "@/data/apiCalls/profile";
import { toast } from "sonner";

type ProfileDetailsEditorProps = {
  account: StudentAccount;
  onSave: (details: Pick<StudentAccount, "fullName" | "department" | "avatarDataUrl">) => Promise<void> | void;
  onCancel: () => void;
};

export function ProfileDetailsEditor({ account, onSave, onCancel }: ProfileDetailsEditorProps) {
  const [fullName, setFullName] = useState(account.fullName);
  const [department, setDepartment] = useState(account.department);
  const [avatarDataUrl, setAvatarDataUrl] = useState(account.avatarDataUrl ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setAvatarFile(file);
      setAvatarDataUrl(await compressImageUpload(file, 560));
      setFeedback("");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not load that image.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (fullName.trim().length < 2 || !department.trim()) {
      setFeedback("Add your name and department before saving.");
      return;
    }
    setSaving(true);
    try {
      let nextAvatarUrl = avatarDataUrl;
      if (avatarFile) {
        try {
          const response = await uploadAvatar(avatarFile);
          nextAvatarUrl = response.data.avatar.url;
          toast.success("Avatar uploaded.");
        } catch (error) {
          setFeedback(error instanceof Error ? error.message : "Could not upload avatar.");
          return;
        }
      }
      await onSave({
        fullName: fullName.trim(),
        department: department.trim(),
        ...(nextAvatarUrl ? { avatarDataUrl: nextAvatarUrl } : {}),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="profile-details-editor" onSubmit={handleSubmit}>
      <div className="profile-details-editor__head">
        <div>
          <span className="eyebrow">PROFILE SETTINGS</span>
          <h2>Edit your profile</h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close profile editor"
          onClick={onCancel}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      <div className="profile-details-editor__body">
        <label className="profile-photo-upload">
          {avatarDataUrl ? (
            <img src={avatarDataUrl} alt="New profile photo preview" />
          ) : (
            <span>
              <ImagePlus size={20} aria-hidden="true" /> Add a photo
            </span>
          )}
          <input type="file" accept="image/*" onChange={handleImage} />
          <small>Choose a clear photo · up to 8 MB</small>
        </label>
        <div className="profile-details-editor__fields">
          <label className="auth-field">
            <span>Full name</span>
            <input
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </label>
          <label className="auth-field">
            <span>Department</span>
            <input value={department} onChange={(event) => setDepartment(event.target.value)} />
          </label>
          <label className="auth-field">
            <span>OAU student email</span>
            <input value={account.email} readOnly aria-readonly="true" />
            <small>Email is fixed for this GigDex account.</small>
          </label>
        </div>
      </div>
      {feedback && (
        <p className="auth-feedback" role="alert">
          {feedback}
        </p>
      )}
      <div className="profile-details-editor__actions">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          <Save aria-hidden="true" /> Save profile
        </Button>
      </div>
    </form>
  );
}
