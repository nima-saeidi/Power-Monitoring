import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Trash2,
  Upload,
  ChevronLeft,
} from "lucide-react";

import { Button, Container } from "@/core/components/ui";
import { usePostImport } from "../../hooks/useCreatepostWithTemplate";

export default function PostImportPage() {
  const {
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
  } = usePostImport();

  return (
    <Container>
      <div className="border-b border-gray-100 px-6 py-6 sm:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
            <FileSpreadsheet size={22} className="text-primary" />
          </div>

          <div>
            <h1 className="text-lg font-bold text-gray-900">افزودن پست</h1>

            <p className="mt-1 text-xs text-gray-500">
              ثبت اطلاعات پست از طریق فایل Excel
            </p>
          </div>
        </div>
      </div>

      <div className="grid min-h-[560px] grid-cols-1 lg:grid-cols-2">
        <div className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/[0.03] via-white to-primary/[0.08] px-8 py-12 lg:order-2">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/[0.04]" />

          <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-primary/[0.04]" />

          <div className="relative flex flex-col items-center">
            <img
              src="/images/posts/postsBasicInfo.png"
              alt="basicInfo"
              className="relative mt-2 opacity-70"
              style={{
                width: "300px",
              }}
            />

            <div className="mt-6 text-center">
              <p className="text-sm font-medium text-gray-700">
                ثبت سریع اطلاعات پست
              </p>

              <p className="mt-2 max-w-xs text-xs leading-6 text-gray-400">
                اطلاعات چندین پست را با استفاده از فایل Excel در یک مرحله ثبت
                کنید.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:order-1">
          <div className="w-full max-w-lg">
            <h2 className="mt-5 text-lg font-bold leading-10 text-gray-900">
              فایل اطلاعات پست را بارگذاری کنید
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-500">
              ابتدا تمپلیت را دریافت کرده و اطلاعات مورد نیاز را وارد کنید. سپس
              فایل تکمیل‌شده را انتخاب و برای ثبت نهایی ارسال کنید.
            </p>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              disabled={isDownloadingTemplate || isUploading}
              className="mt-7 flex w-full items-center justify-between rounded-2xl border border-gray-200 bg-gray-50/70 p-4 text-right transition-all hover:border-primary/20 hover:bg-primary/[0.03] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                  <Download size={18} className="text-gray-600" />
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-800">
                    دانلود تمپلیت
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    فایل استاندارد Excel
                  </p>
                </div>
              </div>

              <ChevronLeft size={18} className="text-gray-400" />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              hidden
              accept=".xlsx,.xls"
              onChange={handleFileChange}
            />

            {!selectedFile && (
              <button
                type="button"
                onClick={handleSelectFile}
                disabled={isUploading}
                className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white px-6 py-10 transition-all hover:border-primary/40 hover:bg-primary/[0.02] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Upload size={24} className="text-primary" />
                </div>

                <p className="mt-4 text-sm font-medium text-gray-800">
                  برای انتخاب فایل کلیک کنید
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  فرمت‌های مجاز: XLSX و XLS · حداکثر ۱۰ مگابایت
                </p>
              </button>
            )}

            {selectedFile && (
              <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/[0.03] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                    <FileSpreadsheet size={23} className="text-primary" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-gray-800">
                        {selectedFile.name}
                      </p>

                      <CheckCircle2
                        size={16}
                        className="shrink-0 text-success"
                      />
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    disabled={isUploading}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <Button
                  color="primary"
                  isLoading={isUploading}
                  isDisabled={isUploading}
                  onClick={handleUploadFile}
                  className="mt-4 h-12 w-full shadow-md shadow-primary/20"
                  startContent={!isUploading && <Upload size={18} />}
                >
                  {isUploading
                    ? "در حال ثبت اطلاعات..."
                    : "ثبت نهایی و بارگذاری فایل"}
                </Button>
              </div>
            )}

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-gray-50 px-4 py-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-300" />

              <p className="text-xs leading-6 text-gray-400">
                قبل از ثبت نهایی، از تکمیل صحیح اطلاعات و عدم تغییر ساختار فایل
                تمپلیت اطمینان حاصل کنید.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
