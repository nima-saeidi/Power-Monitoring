import type { CollapseProps } from "antd";
import { Button, Collapse, Space } from "antd";
import type { AntdAccordionFilterProps } from "../../../shared/types/accordion";

export default function AccordionFilter({
  sections,
  collapsible,
  onChange,
  className,
  style,
  actions,
  onApply,
  onReset,
  showDefaultActions = true,
  applyText = "اعمال",
  resetText = "بازنشانی",
}: AntdAccordionFilterProps) {
  const hasActionHandlers = Boolean(onApply || onReset);

  const content = (
    <div className="space-y-4">
      <div className="flex gap-2 flex-col sm:flex-row">
        {sections.map((section) => (
          <div key={String(section.key)} className="space-y-2 w-full">
            {section.label && (
              <div className="text-xs font-medium text-gray-700 dark:text-gray-200">
                {section.label}
              </div>
            )}
            <div>{section.content}</div>
          </div>
        ))}
      </div>
      {(actions || (showDefaultActions && hasActionHandlers)) && (
        <div className="pt-2 flex items-center justify-end">
          {actions ? (
            actions
          ) : (
            <Space>
              {onReset && <Button onClick={onReset}>{resetText}</Button>}
              {onApply && (
                <Button type="primary" onClick={onApply}>
                  {applyText}
                </Button>
              )}
            </Space>
          )}
        </div>
      )}
    </div>
  );

  const singleItem: CollapseProps["items"] = [
    {
      key: "filters",
      label: "فیلترها",
      children: content,
      classNames: { body: "dark:bg-[#202837]" },
    },
  ];

  const effectiveCollapsible: "header" | "icon" | undefined =
    collapsible === "header" || collapsible === "icon" ? collapsible : undefined;

  return (
    <Collapse
      className={`${className} !mb-8`}
      expandIconPosition="end"
      style={style}
      items={singleItem}
      collapsible={effectiveCollapsible}
      onChange={onChange}
    />
  );
}
