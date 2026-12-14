import { useRef, useState, type ChangeEvent } from "react";
import { AddToast } from "@/core/components/ui";
import { useGetPostTemplateFileQuery } from "../../services/query";
import { useCreatePostWithTemplateMutation } from "../../services/mutation";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];

export const usePostImport = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { refetch: downloadTemplate, isFetching: isDownloadingTemplate } =
    useGetPostTemplateFileQuery();

  const { mutateAsync: uploadPostWithTemplate, isPending: isUploading } =
    useCreatePostWithTemplateMutation();

  const handleSelectFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const isValidType =
      ALLOWED_FILE_TYPES.includes(file.type) ||
      file.name.endsWith(".xlsx") ||
      file.name.endsWith(".xls");

    if (!isValidType) {
      AddToast({
        title: "فرمت فایل نامعتبر",
        color: "danger",
        description: "لطفاً فقط فایل Excel با فرمت xlsx یا xls انتخاب کنید.",
      });

      event.target.value = "";

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      AddToast({
        title: "حجم فایل زیاد است",
        color: "danger",
        description: "حداکثر حجم فایل مجاز ۱۰ مگابایت است.",
      });

      event.target.value = "";

      return;
    }

    setSelectedFile(file);

    event.target.value = "";
  };

  const handleRemoveFile = () => {
    if (isUploading) return;

    setSelectedFile(null);
  };

  const handleUploadFile = async () => {
    if (!selectedFile) {
      AddToast({
        title: "فایلی انتخاب نشده",
        color: "warning",
        description: "ابتدا فایل اطلاعات پست را انتخاب کنید.",
      });

      return;
    }

    try {
      await uploadPostWithTemplate(selectedFile);

      AddToast({
        title: "ثبت موفق",
        color: "success",
        description: "اطلاعات پست با موفقیت ثبت شد.",
      });

      setSelectedFile(null);
    } catch (error) {
      console.error("Upload post template error:", error);

      AddToast({
        title: "خطا در بارگذاری",
        color: "danger",
        description: "بارگذاری فایل با خطا مواجه شد. لطفاً دوباره تلاش کنید.",
      });
    }
  };

 const handleDownloadTemplate = async () => {
   try {
     const { data } = await downloadTemplate();

     if (!data) return;

     console.log("Downloaded file:", {
       type: data.type,
       size: data.size,
     });

     const url = window.URL.createObjectURL(data);

     const link = document.createElement("a");

     link.href = url;
     link.download = "post-template.xlsx";

     document.body.appendChild(link);

     link.click();

     link.remove();

     window.URL.revokeObjectURL(url);
   } catch (error) {
     console.error("Download template error:", error);

     AddToast({
       title: "خطا",
       color: "danger",
       description: "دانلود تمپلیت با خطا مواجه شد",
     });
   }
 };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 KB";

    const kb = bytes / 1024;

    if (kb < 1024) {
      return `${kb.toFixed(0)} KB`;
    }

    return `${(kb / 1024).toFixed(2)} MB`;
  };

  return {
    fileInputRef,

    selectedFile,

    isUploading,
    isDownloadingTemplate,

    handleSelectFile,
    handleFileChange,
    handleRemoveFile,
    handleUploadFile,
    handleDownloadTemplate,

    formatFileSize,
  };
};
