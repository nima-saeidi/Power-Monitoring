import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  Eye,
  MapPin,
  Network,
  Plus,
  RadioTower,
  Save,
  Server,
  X,
  Zap,
} from "lucide-react";

import { useGetPostsByIdQuery } from "../../services/query";
import { updatePost } from "../../services/api";
import type { TGetPostsResult } from "../../services/interface";
import { AddToast, Button, Input } from "@/core/components/ui";
import PageLoader from "@/core/components/common/PageLoader";
import { Modal } from "@/core/components/ui/Modal";

const display = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  return String(value);
};

const numberDisplay = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString("fa-IR")
    : String(value);
};

const metadataToJson = (metadata: TGetPostsResult["metadata_info"]) =>
  JSON.stringify(metadata ?? {}, null, 2);

const InfoItem = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
    <div className="text-[10px] text-slate-400">{label}</div>
    <div className="mt-1 break-words text-sm font-medium text-slate-700">
      {value}
    </div>
  </div>
);

const Section = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary">
        {icon}
      </span>
      <h2 className="text-base font-bold text-slate-800">{title}</h2>
    </div>
    {children}
  </section>
);

interface EditPostModalProps {
  post: TGetPostsResult;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onSave: (payload: Record<string, unknown>) => Promise<void>;
}

const EditPostModal = ({
  post,
  isOpen,
  isPending,
  onClose,
  onSave,
}: EditPostModalProps) => {
  const [form, setForm] = useState(() => ({
    name: post.name ?? "",
    supply_source: post.supply_source ?? "",
    location_id: post.location_id == null ? "" : String(post.location_id),
    transformer_specs: post.transformer_specs ?? "",
    ip_address: post.ip_address ?? "",
    port: post.port == null ? "" : String(post.port),
    latitude: post.latitude == null ? "" : String(post.latitude),
    longitude: post.longitude == null ? "" : String(post.longitude),
    is_active: post.is_active,
    consecutive_failures: String(post.consecutive_failures ?? 0),
    metadata: metadataToJson(post.metadata_info),
  }));

  useEffect(() => {
    if (!isOpen) return;
    setForm({
      name: post.name ?? "",
      supply_source: post.supply_source ?? "",
      location_id: post.location_id == null ? "" : String(post.location_id),
      transformer_specs: post.transformer_specs ?? "",
      ip_address: post.ip_address ?? "",
      port: post.port == null ? "" : String(post.port),
      latitude: post.latitude == null ? "" : String(post.latitude),
      longitude: post.longitude == null ? "" : String(post.longitude),
      is_active: post.is_active,
      consecutive_failures: String(post.consecutive_failures ?? 0),
      metadata: metadataToJson(post.metadata_info),
    });
  }, [isOpen, post]);

  if (!isOpen) return null;

  const update = (key: keyof typeof form, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    let metadata: Record<string, unknown> = {};
    try {
      const parsed = JSON.parse(form.metadata || "{}");
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        throw new Error("metadata");
      metadata = parsed;
    } catch {
      AddToast({
        color: "danger",
        title: "اطلاعات فیلدهای سفارشی معتبر نیست",
        description: "ساختار metadata_info باید JSON معتبر باشد.",
      });
      return;
    }

    await onSave({
      name: form.name.trim(),
      supply_source: form.supply_source.trim(),
      location_id: form.location_id === "" ? null : Number(form.location_id),
      transformer_specs: form.transformer_specs.trim(),
      ip_address: form.ip_address.trim() || null,
      port: form.port === "" ? 502 : Number(form.port),
      latitude: form.latitude === "" ? 0 : Number(form.latitude),
      longitude: form.longitude === "" ? 0 : Number(form.longitude),
      metadata_info: metadata,
      is_active: form.is_active,
      consecutive_failures:
        form.consecutive_failures === ""
          ? 0
          : Number(form.consecutive_failures),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="3xl"
      scrollBehavior="inside"
      isDismissable={!isPending}
      classNames={{ base: "p-2" }}
    >
      <Modal.Header>
        <div className="p-4">
          <h2 className="text-lg font-bold text-slate-800">ویرایش پست</h2>
          <p className="mt-1 text-xs font-normal text-slate-400">
            اطلاعات پست را ویرایش کنید.
          </p>
        </div>
      </Modal.Header>
      <Modal.Body className="p-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            label="نام پست"
          />
          <Input
            value={form.supply_source}
            onChange={(e) => update("supply_source", e.target.value)}
            label="محل تغذیه"
          />
          <Input
            value={form.location_id}
            onChange={(e) => update("location_id", e.target.value)}
            label="شناسه موقعیت"
            direction="ltr"
          />
          <Input
            value={form.transformer_specs}
            onChange={(e) => update("transformer_specs", e.target.value)}
            label="مشخصات ترانس / جریان"
          />
          <Input
            value={form.ip_address}
            onChange={(e) => update("ip_address", e.target.value)}
            label="IP"
            direction="ltr"
          />
          <Input
            value={form.port}
            onChange={(e) => update("port", e.target.value)}
            label="Port"
            direction="ltr"
          />
          <Input
            value={form.latitude}
            onChange={(e) => update("latitude", e.target.value)}
            label="Latitude"
            direction="ltr"
          />
          <Input
            value={form.longitude}
            onChange={(e) => update("longitude", e.target.value)}
            label="Longitude"
            direction="ltr"
          />
          <Input
            value={form.consecutive_failures}
            onChange={(e) => update("consecutive_failures", e.target.value)}
            label="خطاهای متوالی"
            direction="ltr"
          />
          <label className="flex h-12 cursor-pointer items-center justify-between rounded-medium border-medium border-secondary-200 px-4">
            <span className="text-sm text-slate-600">وضعیت فعال</span>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => update("is_active", e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
          </label>
        </div>
        <div className="mt-5">
          <label className="mb-2 block text-xs font-medium text-slate-600">
            فیلدهای سفارشی (metadata_info)
          </label>
          <textarea
            value={form.metadata}
            onChange={(e) => update("metadata", e.target.value)}
            dir="ltr"
            rows={10}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 outline-none transition focus:border-primary focus:bg-white"
            spellCheck={false}
          />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button
          type="button"
          variant="flat"
          color="default"
          onClick={onClose}
          isDisabled={isPending}
          startContent={<X size={15} />}
        >
          انصراف
        </Button>
        <Button
          type="button"
          onClick={() => void submit()}
          isLoading={isPending}
          startContent={<Save size={15} />}
        >
          ذخیره تغییرات
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const id = Number(postId);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const {
    data: post,
    isLoading,
    isError,
    refetch,
  } = useGetPostsByIdQuery(id, {
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 15_000,
  });
  const { mutateAsync: updateMutate, isPending } = useMutation({
    mutationFn: updatePost,
  });

  const locationObject = useMemo(
    () =>
      post?.location && typeof post.location === "object"
        ? (post.location as Record<string, unknown>)
        : null,
    [post?.location],
  );

  const save = async (payload: Record<string, unknown>) => {
    if (!post) return;
    try {
      await updateMutate({ postId: post.id, dto: payload as never });
      await queryClient.invalidateQueries({
        queryKey: ["getPostById", post.id],
      });
      await queryClient.invalidateQueries({ queryKey: ["getPostsList"] });
      await queryClient.invalidateQueries({ queryKey: ["monitoring-posts"] });
      setIsEditOpen(false);
      AddToast({
        color: "success",
        title: "ویرایش موفق",
        description: "اطلاعات پست با موفقیت بروزرسانی شد.",
      });
      void refetch();
    } catch {
    }
  };

  if (!Number.isInteger(id) || id <= 0)
    return (
      <div dir="rtl" className="p-8 text-center text-sm text-red-500">
        شناسه پست معتبر نیست.
      </div>
    );
  if (isLoading)
    return (
      <PageLoader
        title="در حال دریافت اطلاعات پست"
        message="لطفاً صبر کنید، اطلاعات کامل پست در حال دریافت است..."
      />
    );
  if (isError || !post)
    return (
      <div dir="rtl" className="mx-auto max-w-2xl p-8 text-center">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">
          اطلاعات پست دریافت نشد.
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={() => void refetch()}>تلاش مجدد</Button>
          <Button variant="flat" color="default" onClick={() => navigate(-1)}>
            بازگشت
          </Button>
        </div>
      </div>
    );

  return (
    <div dir="rtl" className="w-full space-y-4 p-2 sm:p-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-3 inline-flex items-center gap-1 text-xs text-slate-400 transition hover:text-primary"
          >
            <ArrowRight size={14} /> بازگشت
          </button>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary">
              <RadioTower size={24} />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-800">{post.name}</h1>
              <p className="mt-1 text-xs text-slate-400">
                جزئیات کامل پست برق · شناسه {post.id.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => navigate(`/feeders/create?postId=${post.id}`)}
            variant="flat"
            startContent={<Plus size={16} />}
          >
            افزودن فیدر
          </Button>
          <Button
            onClick={() => navigate(`/posts/${post.id}/edit`)}
            startContent={<Edit3 size={16} />}
          >
            ویرایش پست
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Section title="اطلاعات اصلی پست" icon={<Zap size={18} />}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem label="نام پست" value={display(post.name)} />
            <InfoItem label="شناسه" value={numberDisplay(post.id)} />
            <InfoItem label="محل تغذیه" value={display(post.supply_source)} />
            <InfoItem
              label="مشخصات ترانس / جریان"
              value={display(post.transformer_specs)}
            />
            <InfoItem
              label="وضعیت"
              value={
                <span
                  className={
                    post.is_active && post.consecutive_failures === 0
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }
                >
                  {post.is_active && post.consecutive_failures === 0
                    ? "متصل"
                    : "قطع"}
                </span>
              }
            />
            <InfoItem
              label="خطاهای متوالی"
              value={numberDisplay(post.consecutive_failures)}
            />
            <InfoItem
              label="Location ID"
              value={numberDisplay(post.location_id)}
            />
          </div>
        </Section>
        <Section title="موقعیت مکانی" icon={<MapPin size={18} />}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoItem
              label="Latitude"
              value={
                <span dir="ltr" className="font-mono">
                  {display(post.latitude)}
                </span>
              }
            />
            <InfoItem
              label="Longitude"
              value={
                <span dir="ltr" className="font-mono">
                  {display(post.longitude)}
                </span>
              }
            />
          </div>
          {locationObject && (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.entries(locationObject).map(([key, value]) => (
                <InfoItem
                  key={key}
                  label={`Location · ${key}`}
                  value={
                    typeof value === "object"
                      ? JSON.stringify(value)
                      : display(value)
                  }
                />
              ))}
            </div>
          )}
        </Section>
        <Section title="فیلدهای سفارشی" icon={<Server size={18} />}>
          {post.metadata_info && Object.keys(post.metadata_info).length ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.entries(post.metadata_info).map(([key, item]) => (
                <InfoItem
                  key={key}
                  label={key}
                  value={
                    typeof item === "object" && item !== null && "value" in item
                      ? display(item.value)
                      : display(item)
                  }
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">فیلد سفارشی ثبت نشده است.</p>
          )}
        </Section>
      </div>

      <Section
        title={`فیدرهای پست (${post.feeders.length.toLocaleString("fa-IR")})`}
        icon={<CheckCircle2 size={18} />}
      >
        {post.feeders.length ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {post.feeders.map((feeder) => (
              <div
                key={feeder.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-700">
                        {display(feeder.name)}
                      </h3>
                      <button
                        type="button"
                        title="جزئیات فیدر"
                        onClick={() => navigate(`/feeders/${feeder.id}`)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        title="ویرایش فیدر"
                        onClick={() => navigate(`/feeders/${feeder.id}/edit`)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                      >
                        <Edit3 size={13} />
                      </button>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Feeder ID: {feeder.id.toLocaleString("fa-IR")}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-[10px] ${feeder.is_active && (feeder.consecutive_failures ?? 0) === 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
                  >
                    {feeder.is_active &&
                    (feeder.consecutive_failures ?? 0) === 0
                      ? "متصل"
                      : "قطع"}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <InfoItem label="نوع" value={display(feeder.feeder_type)} />
                  <InfoItem
                    label="حداکثر جریان"
                    value={`${numberDisplay(feeder.max_current)} A`}
                  />
                  <InfoItem label="IP" value={display(feeder.ip_address)} />
                  <InfoItem label="Port" value={numberDisplay(feeder.port)} />

                  <InfoItem
                    label="Active Power Register"
                    value={numberDisplay(feeder.active_power_register)}
                  />
                  <InfoItem
                    label="Reactive Power Register"
                    value={numberDisplay(feeder.reactive_power_register)}
                  />
                  <InfoItem
                    label="Voltage Register"
                    value={numberDisplay(feeder.voltage_register)}
                  />
                  <InfoItem
                    label="Current Register"
                    value={numberDisplay(feeder.current_register)}
                  />
                  <InfoItem
                    label="Power Factor Register"
                    value={numberDisplay(feeder.power_factor_register)}
                  />
                  <InfoItem
                    label="Metadata"
                    value={
                      feeder.metadata_info
                        ? JSON.stringify(feeder.metadata_info)
                        : "—"
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
            برای این پست فیدری ثبت نشده است.
          </div>
        )}
      </Section>

      <EditPostModal
        post={post}
        isOpen={isEditOpen}
        isPending={isPending}
        onClose={() => setIsEditOpen(false)}
        onSave={save}
      />
    </div>
  );
}
