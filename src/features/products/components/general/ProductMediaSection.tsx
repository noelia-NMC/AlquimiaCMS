import { useEffect, useState } from "react";
import { ImageIcon, LoaderCircle, Pencil, Plus, Trash2, Video, X } from "lucide-react";
import type {
  ProductImage,
  ProductMediaResponse,
  ProductMediaRole,
} from "../../types/product.types";
import {
  getProductMediaAssets,
  removeMediaFromProduct,
  replaceProductMedia,
} from "../../services/productMediaService";
import {
  createImageFromFile,
  formatFileSize,
  revokeProductImagePreview,
} from "../../utils/productHelpers";
import { ProductDropzone } from "./ProductDropzone";

interface ProductMediaSectionProps {
  isCreating: boolean;
  productId: string | null;
  onNotice: (type: "success" | "error", message: string) => void;
  getErrorMessage: (error: unknown) => string;
  onRefreshProduct?: () => Promise<void> | void;
}

const inputClassName =
  "mt-2 h-10 w-full rounded-md border border-alquimia-border bg-alquimia-white px-3 text-[13px] text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted";

const mediaRoleLabels: Record<ProductMediaRole, string> = {
  MAIN: "Imagen principal",
  GALLERY: "Galería",
  THUMBNAIL: "Miniatura",
  BANNER: "Banner",
};

const mediaRoleDescriptions: Record<ProductMediaRole, string> = {
  MAIN: "Imagen principal de la ficha y del listado.",
  GALLERY: "Imagen adicional para la galería del producto.",
  THUMBNAIL: "Vista compacta para tarjetas o resultados.",
  BANNER: "Imagen horizontal para espacios destacados.",
};

function getMediaAltText(item: ProductMediaResponse) {
  return (
    item.media.altText?.trim() ||
    item.media.originalFileName ||
    mediaRoleLabels[item.imageRole]
  );
}

function formatDimensions(item: ProductMediaResponse) {
  if (item.media.mediaType === "VIDEO") {
    return item.media.durationSeconds
      ? `${Math.round(item.media.durationSeconds)} s`
      : "Video corto";
  }

  if (!item.media.width || !item.media.height) {
    return "Dimensiones no disponibles";
  }

  return `${item.media.width} × ${item.media.height} px`;
}

export function ProductMediaSection({
  isCreating,
  productId,
  onNotice,
  getErrorMessage,
  onRefreshProduct,
}: ProductMediaSectionProps) {
  const [mediaItems, setMediaItems] = useState<ProductMediaResponse[]>([]);
  const [selectedImage, setSelectedImage] = useState<ProductImage | null>(null);
  const [imageRole, setImageRole] = useState<ProductMediaRole>("MAIN");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);
  const [isSavingMedia, setIsSavingMedia] = useState(false);
  const [deletingMediaId, setDeletingMediaId] = useState<string | null>(null);

  useEffect(() => {
    return () => revokeProductImagePreview(selectedImage);
  }, [selectedImage]);

  useEffect(() => {
    let isCurrentRequest = true;

    if (!productId || isCreating) {
      setMediaItems([]);
      setIsLoadingMedia(false);
      return () => {
        isCurrentRequest = false;
      };
    }

    setIsLoadingMedia(true);

    void getProductMediaAssets(productId)
      .then((items) => {
        if (isCurrentRequest) {
          setMediaItems(items);
        }
      })
      .catch((error: unknown) => {
        if (isCurrentRequest) {
          setMediaItems([]);
          onNotice("error", getErrorMessage(error));
        }
      })
      .finally(() => {
        if (isCurrentRequest) {
          setIsLoadingMedia(false);
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [getErrorMessage, isCreating, onNotice, productId]);

  function resetMediaForm() {
    setSelectedImage(null);
    setImageRole("MAIN");
    setDisplayOrder("0");
    setAltText("");
    setCaption("");
    setEditingMediaId(null);
  }

  async function refreshMedia() {
    if (!productId) {
      setMediaItems([]);
      return [];
    }

    const items = await getProductMediaAssets(productId);
    setMediaItems(items);
    return items;
  }

  function handleImageChange(file: File | null) {
    setSelectedImage(file ? createImageFromFile(file) : null);

    if (file?.type.startsWith("video/") && (imageRole === "MAIN" || imageRole === "THUMBNAIL")) {
      setImageRole("GALLERY");
    }
  }

  function handleEditMedia(item: ProductMediaResponse) {
    if (isSavingMedia || deletingMediaId) {
      return;
    }

    setSelectedImage(null);
    setEditingMediaId(item.id);
    setImageRole(item.imageRole);
    setDisplayOrder(String(item.displayOrder));
    setAltText(item.media.altText ?? "");
    setCaption(item.media.caption ?? "");
  }

  async function handleSaveMedia() {
    if (!productId || !selectedImage?.file || isSavingMedia) {
      if (!selectedImage?.file) {
        onNotice("error", "Selecciona una foto o un video para continuar.");
      }
      return;
    }

    const numericOrder = Number(displayOrder);

    if (
      selectedImage.file.type.startsWith("video/") &&
      (imageRole === "MAIN" || imageRole === "THUMBNAIL")
    ) {
      onNotice(
        "error",
        "Los videos cortos deben guardarse en Galería o Banner.",
      );
      return;
    }

    if (!Number.isInteger(numericOrder) || numericOrder < 0) {
      onNotice(
        "error",
        "El orden de la imagen debe ser un número entero mayor o igual a 0.",
      );
      return;
    }

    const existingSingleton =
      imageRole === "GALLERY"
        ? null
        : (mediaItems.find(
            (item) =>
              item.imageRole === imageRole && item.id !== editingMediaId,
          ) ?? null);
    const previousProductMediaId =
      editingMediaId ?? existingSingleton?.id ?? null;

    setIsSavingMedia(true);

    try {
      await replaceProductMedia(productId, selectedImage.file, imageRole, {
        folder: "products",
        altText,
        caption,
        displayOrder: numericOrder,
        previousProductMediaId,
      });
      await refreshMedia();

      if (onRefreshProduct) {
        await onRefreshProduct();
      }

      onNotice(
        "success",
        previousProductMediaId
          ? "Archivo reemplazado correctamente."
          : "Archivo agregado correctamente.",
      );
      resetMediaForm();
    } catch (error) {
      try {
        await refreshMedia();
      } catch {
        // La notificación principal conserva el error original.
      }
      onNotice("error", getErrorMessage(error));
    } finally {
      setIsSavingMedia(false);
    }
  }

  async function handleDeleteMedia(item: ProductMediaResponse) {
    if (!productId || deletingMediaId || isSavingMedia) {
      return;
    }

    setDeletingMediaId(item.id);

    try {
      await removeMediaFromProduct(productId, item.id);
      await refreshMedia();

      if (editingMediaId === item.id) {
        resetMediaForm();
      }

      if (onRefreshProduct) {
        await onRefreshProduct();
      }

      onNotice("success", "Archivo quitado del producto correctamente.");
    } catch (error) {
      onNotice("error", getErrorMessage(error));
    } finally {
      setDeletingMediaId(null);
    }
  }

  const isActionBusy = isSavingMedia || deletingMediaId !== null;
  const selectedIsVideo = Boolean(selectedImage?.file.type.startsWith("video/"));

  return (
    <section className="border border-alquimia-border bg-alquimia-white px-5 py-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ImageIcon size={17} className="text-alquimia-gold" />
            <Video size={16} className="text-alquimia-gold" />
            <h2 className="text-[15px] font-semibold text-alquimia-black">
              Fotos y videos del producto
            </h2>
          </div>

          <p className="mt-1 text-[12px] leading-5 text-alquimia-muted">
            Agrega la foto principal, imágenes adicionales o videos cortos.
          </p>
        </div>

        {editingMediaId && (
          <button
            type="button"
            onClick={resetMediaForm}
            disabled={isSavingMedia}
            className="inline-flex items-center gap-1 text-left text-[13px] font-semibold text-alquimia-muted transition hover:text-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={14} />
            Cancelar reemplazo
          </button>
        )}
      </div>

      {isCreating || !productId ? (
        <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-5 text-center text-[13px] font-medium text-alquimia-muted">
          Guarda primero el producto para poder agregar fotos o videos.
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(280px,.8fr)_minmax(0,1.2fr)]">
            <ProductDropzone
              label={
                editingMediaId
                  ? "Nuevo archivo de reemplazo*"
                  : "Foto o video*"
              }
              image={selectedImage}
              onChange={handleImageChange}
              disabled={isSavingMedia}
            />

            <div className="grid content-start gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Rol de la imagen*
                </span>
                <select
                  value={imageRole}
                  onChange={(event) =>
                    setImageRole(event.target.value as ProductMediaRole)
                  }
                  disabled={isSavingMedia || editingMediaId !== null}
                  className={inputClassName}
                >
                  <option value="MAIN" disabled={selectedIsVideo}>Imagen principal</option>
                  <option value="GALLERY">Galería</option>
                  <option value="THUMBNAIL" disabled={selectedIsVideo}>Miniatura</option>
                  <option value="BANNER">Banner</option>
                </select>
                <p className="mt-1 text-[11px] leading-4 text-alquimia-muted">
                  {mediaRoleDescriptions[imageRole]}
                </p>
              </label>

              <label className="block">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Orden
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={displayOrder}
                  onChange={(event) => setDisplayOrder(event.target.value)}
                  disabled={isSavingMedia}
                  className={inputClassName}
                />
              </label>

              <label className="block md:col-span-2">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Descripción breve del archivo
                </span>
                <input
                  type="text"
                  value={altText}
                  onChange={(event) => setAltText(event.target.value)}
                  disabled={isSavingMedia}
                  maxLength={255}
                  placeholder="Describe brevemente lo que aparece"
                  className={inputClassName}
                />
                <p className="mt-1 text-[11px] text-alquimia-muted">
                  Ayuda a entender el contenido si el archivo no carga.
                </p>
              </label>

              <label className="block md:col-span-2">
                <span className="text-[13px] font-medium text-alquimia-black">
                  Información adicional
                </span>
                <textarea
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  disabled={isSavingMedia}
                  rows={3}
                  maxLength={500}
                  placeholder="Texto opcional para acompañar el archivo"
                  className="mt-2 w-full resize-y rounded-md border border-alquimia-border bg-alquimia-white px-3 py-3 text-[13px] leading-5 text-alquimia-black outline-none transition focus:border-alquimia-black disabled:cursor-not-allowed disabled:bg-alquimia-soft disabled:text-alquimia-muted"
                />
              </label>

              <div className="flex justify-end md:col-span-2">
                <button
                  type="button"
                  onClick={handleSaveMedia}
                  disabled={isSavingMedia || !selectedImage?.file}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-alquimia-black px-5 text-[13px] font-semibold text-alquimia-white transition hover:bg-alquimia-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSavingMedia ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : editingMediaId ? (
                    <Pencil size={15} />
                  ) : (
                    <Plus size={15} />
                  )}
                  {editingMediaId
                    ? "Reemplazar archivo"
                    : imageRole === "GALLERY"
                      ? "Agregar a galería"
                      : "Guardar archivo"}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-alquimia-border pt-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-[13px] font-semibold text-alquimia-black">
                Archivos asociados
              </h3>
              <p className="text-[12px] text-alquimia-muted">
                {mediaItems.length}{" "}
                {mediaItems.length === 1 ? "archivo" : "archivos"}
              </p>
            </div>

            {isLoadingMedia ? (
              <div className="flex min-h-36 items-center justify-center gap-2 text-[13px] text-alquimia-muted">
                <LoaderCircle size={17} className="animate-spin" />
                Cargando archivos...
              </div>
            ) : mediaItems.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-alquimia-border bg-alquimia-soft px-4 py-7 text-center text-[13px] text-alquimia-muted">
                Este producto todavía no tiene fotos ni videos.
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {[...mediaItems]
                  .sort((first, second) => {
                    if (first.imageRole !== second.imageRole) {
                      return first.imageRole.localeCompare(second.imageRole);
                    }
                    return first.displayOrder - second.displayOrder;
                  })
                  .map((item) => {
                    const isDeleting = deletingMediaId === item.id;
                    const isEditing = editingMediaId === item.id;

                    return (
                      <article
                        key={item.id}
                        className={`overflow-hidden rounded-xl border transition ${
                          isEditing
                            ? "border-alquimia-gold bg-alquimia-gold/5"
                            : "border-alquimia-border bg-alquimia-white hover:border-alquimia-gold/60"
                        }`}
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-alquimia-soft">
                          {item.media.mediaType === "VIDEO" ? (
                            <video
                              src={item.media.url}
                              poster={item.media.posterUrl ?? undefined}
                              controls
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={item.media.url}
                              alt={getMediaAltText(item)}
                              className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
                            />
                          )}
                          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-alquimia-black/85 px-2.5 py-1 text-[11px] font-semibold text-alquimia-white">
                              {mediaRoleLabels[item.imageRole]}
                            </span>
                            {!item.isActive && (
                              <span className="rounded-full bg-alquimia-white/90 px-2.5 py-1 text-[11px] font-semibold text-alquimia-muted">
                                Inactiva
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="p-4">
                          <p className="truncate text-[13px] font-semibold text-alquimia-black">
                            {item.media.originalFileName || item.media.fileName}
                          </p>
                          <p className="mt-1 text-[11px] text-alquimia-muted">
                            {formatDimensions(item)} ·{" "}
                            {formatFileSize(item.media.sizeBytes)}
                          </p>
                          <p className="mt-2 line-clamp-2 min-h-8 text-[12px] leading-4 text-alquimia-muted">
                            {item.media.altText || "Sin texto alternativo"}
                          </p>

                          <div className="mt-3 flex items-center justify-between gap-3 text-[11px] font-semibold text-alquimia-muted">
                            <span>Orden {item.displayOrder}</span>
                            <span>{item.media.mimeType}</span>
                          </div>

                          <div className="mt-4 flex items-center gap-2 border-t border-alquimia-border pt-3">
                            <button
                              type="button"
                              onClick={() => handleEditMedia(item)}
                              disabled={isActionBusy}
                              className="flex flex-1 items-center justify-center gap-2 rounded-md border border-alquimia-border px-3 py-2 text-[12px] font-semibold text-alquimia-black transition hover:border-alquimia-black disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Pencil size={14} />
                              Reemplazar
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDeleteMedia(item)}
                              disabled={isActionBusy}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              aria-label={`Quitar ${mediaRoleLabels[item.imageRole]}`}
                            >
                              {isDeleting ? (
                                <LoaderCircle
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
