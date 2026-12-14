import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  Gauge,
  Network,
  Radio,
  Save,
  Server,
  Zap,
} from "lucide-react";
import { AddToast, Button, Input, Select } from "@/core/components/ui";
import PageLoader from "@/core/components/common/PageLoader";
import { useFeederQuery } from "../services/query";
import {
  useCreateFeederMutation,
  useUpdateFeederMutation,
} from "../services/mutation";
import { useGetPostsListQuery } from "@/features/posts/services/query";
import { getPostDisplayName } from "@/features/posts/utils";
import type { FeederPayload } from "../services/interface";

const typeOptions = [
  { label: "مصرف‌کننده", value: "consumer" },
  { label: "تولیدکننده", value: "producer" },
];

type FormState = Omit<FeederPayload, "post_id"> & { post_id: string };

const empty: FormState = {
  name: "",
  feeder_type: "consumer",
  max_current: null,
  ip_address: "",
  port: 502,
  active_power_register: null,
  reactive_power_register: null,
  voltage_register: null,
  current_register: null,
  power_factor_register: null,
  predicted_active_power_register: null,
  predicted_reactive_power_register: null,
  post_id: "",
};

const n = (v: unknown) => (v == null || v === "" ? "" : String(v));

export default function FeederForm({ mode }: { mode: "create" | "edit" }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { feederId } = useParams();
  const initialPostId =
    new URLSearchParams(window.location.search).get("postId") ?? "";
  const id = Number(feederId);
  const { data: feeder, isLoading } = useFeederQuery(id);
  const { data: posts = [], isLoading: isPostsLoading } = useGetPostsListQuery();
  const createMutation = useCreateFeederMutation();
  const updateMutation = useUpdateFeederMutation();
  const [form, setForm] = useState<FormState>(() => ({
    ...empty,
    post_id: initialPostId,
  }));

  useEffect(() => {
    if (mode === "create") {
      setForm({ ...empty, post_id: initialPostId });
    }
  }, [mode, initialPostId]);

  useEffect(() => {
    if (mode === "edit" && feeder) {
      setForm({
        ...empty,
        name: feeder.name ?? "",
        feeder_type: feeder.feeder_type ?? "consumer",
        max_current: feeder.max_current,
        ip_address: feeder.ip_address ?? "",
        port: feeder.port ?? 502,
        active_power_register: feeder.active_power_register,
        reactive_power_register: feeder.reactive_power_register,
        voltage_register: feeder.voltage_register,
        current_register: feeder.current_register,
        power_factor_register: feeder.power_factor_register,
        predicted_active_power_register: feeder.predicted_active_power_register,
        predicted_reactive_power_register:
          feeder.predicted_reactive_power_register,
        post_id: String(feeder.post_id ?? ""),
      });
    }
  }, [mode, feeder]);

  const set = (key: keyof FormState, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));
  const setNumber = (key: keyof FormState, value: string) =>
    setForm((f) => ({ ...f, [key]: value === "" ? null : Number(value) }));

  const submit = async () => {
    if (!form.name.trim() || !form.post_id) {
      AddToast({
        color: "warning",
        title: "اطلاعات ناقص",
        description: "نام فیدر و پست را وارد کنید.",
      });
      return;
    }
    const payload: FeederPayload = {
      name: form.name.trim(),
      feeder_type: form.feeder_type,
      max_current: form.max_current,
      ip_address: form.ip_address?.trim() || null,
      port: form.port == null ? 502 : Number(form.port),
      active_power_register: form.active_power_register,
      reactive_power_register: form.reactive_power_register,
      voltage_register: form.voltage_register,
      current_register: form.current_register,
      power_factor_register: form.power_factor_register,
      predicted_active_power_register: form.predicted_active_power_register,
      predicted_reactive_power_register: form.predicted_reactive_power_register,
      post_id: Number(form.post_id),
    };

    try {
      if (mode === "edit")
        await updateMutation.mutateAsync({ feederId: id, payload });
      else await createMutation.mutateAsync(payload);
      await queryClient.invalidateQueries({ queryKey: ["feeders"] });
      await queryClient.invalidateQueries({ queryKey: ["feeder", id] });
      await queryClient.invalidateQueries({
        queryKey: ["getPostById", payload.post_id],
      });
      await queryClient.invalidateQueries({ queryKey: ["monitoring-posts"] });
      AddToast({
        color: "success",
        title: mode === "edit" ? "ویرایش موفق" : "ثبت موفق",
        description:
          mode === "edit"
            ? "فیدر با موفقیت ویرایش شد."
            : "فیدر با موفقیت اضافه شد.",
      });
      navigate(
        mode === "edit" ? `/feeders/${id}` : `/posts/${payload.post_id}`,
      );
    } catch {
      return;
    }
  };

  const pending = createMutation.isPending || updateMutation.isPending;
  if (mode === "edit" && isLoading)
    return (
      <PageLoader
        title="در حال دریافت اطلاعات فیدر"
        message="لطفاً صبر کنید، اطلاعات فرم در حال دریافت است..."
      />
    );

  return (
    <div dir="rtl" className="w-full p-2 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-2 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-primary"
            >
              <ArrowRight size={14} /> بازگشت
            </button>
            <h1 className="text-xl font-bold text-slate-800">
              {mode === "edit" ? "ویرایش فیدر" : "افزودن فیدر"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              اطلاعات فیدر و رجیسترهای اندازه‌گیری را وارد کنید.
            </p>
          </div>
          <img
            src="/images/posts/postFeaders.png"
            alt=""
            className="h-24 w-auto object-contain opacity-50 sm:h-28"
          />
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <Radio size={18} className="text-primary" /> اطلاعات اصلی
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              label="نام فیدر"
              isRequired
              endContent={<Radio size={18} />}
            />
            <Input
              value={form.max_current == null ? "" : String(form.max_current)}
              onChange={(e) => setNumber("max_current", e.target.value)}
              label="جریان مجاز"
              maskType="current"
              isRequired
              endContent={<Gauge size={18} />}
            />
            <div className="relative rounded-xl border-2 border-gray-200 px-4 pb-2 pt-3">
              <span className="absolute -top-3 right-4 bg-white px-2 text-sm text-secondary">
                نوع فیدر
              </span>
              <div className="flex gap-6 pt-1">
                {typeOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
                  >
                    <input
                      type="radio"
                      name="feeder-type"
                      value={option.value}
                      checked={form.feeder_type === option.value}
                      onChange={(e) => set("feeder_type", e.target.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
            <Select
              id="feeder-post"
              label="پست"
              isRequired
              isClearable
              isLoading={isPostsLoading}
              options={posts.map((post) => ({
                label: getPostDisplayName(post.name),
                value: post.id,
              }))}
              value={
                posts
                  .map((post) => ({
                    label: getPostDisplayName(post.name),
                    value: post.id,
                  }))
                  .find((option) => String(option.value) === form.post_id) ??
                null
              }
              onChange={(option) =>
                set(
                  "post_id",
                  option && !Array.isArray(option)
                    ? String(
                        (option as { label: string; value: number }).value ??
                          "",
                      )
                    : "",
                )
              }
              getOptionLabel={(option) => option.label ?? ""}
              getOptionValue={(option) => String(option.value ?? "")}
              containerClassName="w-full"
            />
            <Input
              value={form.ip_address ?? ""}
              onChange={(e) => set("ip_address", e.target.value)}
              label="IP"
              direction="ltr"
              maskType="ip"
              isRequired
              labelColor="gray-50"
              endContent={<Network size={18} className="text-secondary-400 ms-2" />}
            />
            <Input
              value={n(form.port)}
              onChange={(e) => setNumber("port", e.target.value)}
              label="Port"
              direction="ltr"
              maskType="port"
              isRequired
              labelColor="gray-50"
              endContent={<Server size={18} className="text-secondary-400 ms-2" />}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <Activity size={18} className="text-primary" /> رجیسترهای
            اندازه‌گیری
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            <Input
              value={n(form.active_power_register)}
              onChange={(e) =>
                setNumber("active_power_register", e.target.value)
              }
              label="توان اکتیو"
              maskType="number"
              isRequired
              endContent={<Zap size={18} />}
            />
            <Input
              value={n(form.reactive_power_register)}
              onChange={(e) =>
                setNumber("reactive_power_register", e.target.value)
              }
              label="توان ری راکتیو"
              maskType="number"
              isRequired
              endContent={<Zap size={18} />}
            />
            <Input
              value={n(form.voltage_register)}
              onChange={(e) => setNumber("voltage_register", e.target.value)}
              label="ولتاژ"
              maskType="number"
              isRequired
              endContent={<Gauge size={18} />}
            />
            <Input
              value={n(form.current_register)}
              onChange={(e) => setNumber("current_register", e.target.value)}
              label="جریان"
              maskType="number"
              isRequired
              endContent={<Activity size={18} />}
            />
            <Input
              value={n(form.power_factor_register)}
              onChange={(e) =>
                setNumber("power_factor_register", e.target.value)
              }
              label="ضریب توان"
              maskType="number"
              isRequired
              endContent={<Gauge size={18} />}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <Server size={18} className="text-primary" /> اطلاعات نرم‌افزاری
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            <Input
              value={n(form.predicted_active_power_register)}
              onChange={(e) =>
                setNumber("predicted_active_power_register", e.target.value)
              }
              label="پیش‌بینی توان اکتیو"
              maskType="number"
              isRequired
              endContent={<Activity size={18} />}
            />
            <Input
              value={n(form.predicted_reactive_power_register)}
              onChange={(e) =>
                setNumber("predicted_reactive_power_register", e.target.value)
              }
              label="پیش‌بینی توان ری راکتیو"
              maskType="number"
              isRequired
              endContent={<Activity size={18} />}
            />
          </div>
        </section>

        <div className="flex justify-end">
          <Button
            onClick={() => void submit()}
            isLoading={pending}
            startContent={<Save size={16} />}
          >
            {mode === "edit" ? "ذخیره تغییرات" : "ثبت فیدر"}
          </Button>
        </div>
      </div>
    </div>
  );
}
