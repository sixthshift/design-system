import { Card } from "@sixthshift/design-system/card";
import { FileDropzone } from "@sixthshift/design-system/file-dropzone";
import { ImageGallery } from "@sixthshift/design-system/image-gallery";
import { gallery } from "../fixtures";
import { Screen } from "../Screen";

export function MediaScreen() {
  return (
    <Screen title="Uploads & media" description="A drop zone and an image gallery.">
      {/* Uploads & media */}
      <Card title="Uploads & media">
        <div className="flex flex-col gap-4">
          <FileDropzone label="Add photos" hint="PNG or JPG, up to 5 MB" maxSize={5 * 1024 * 1024} accept="image/png,image/jpeg" onFilesAccepted={() => {}} />
          <ImageGallery label="Office photos" images={gallery} ratio="landscape" indicator="thumbnails" />
        </div>
      </Card>
    </Screen>
  );
}
