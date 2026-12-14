import type { ReactNode } from "react";

export type HierarchicalTreeNode = {
  id: string;
  children?: HierarchicalTreeNode[];
};

export interface HierarchicalTreeRenderContext<TNode extends HierarchicalTreeNode> {
  node: TNode;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  toggle: () => void;
}

export interface HierarchicalTreeProps<TNode extends HierarchicalTreeNode> {
  node: TNode;
  expanded: Record<string, boolean>;
  onToggle: (id: string) => void;
  renderNode: (
    context: HierarchicalTreeRenderContext<TNode>,
  ) => ReactNode;
  depth?: number;
}

export default function HierarchicalTree<TNode extends HierarchicalTreeNode>({
  node,
  depth = 0,
  expanded,
  onToggle,
  renderNode,
}: HierarchicalTreeProps<TNode>) {
  const hasChildren = Boolean(node.children?.length);
  const isExpanded = Boolean(expanded[node.id]);

  return (
    <div>
      {renderNode({
        node,
        depth,
        hasChildren,
        isExpanded,
        toggle: () => onToggle(node.id),
      })}

      {hasChildren && isExpanded && node.children?.map((child) => (
        <HierarchicalTree
          key={child.id}
          node={child as TNode}
          depth={depth + 1}
          expanded={expanded}
          onToggle={onToggle}
          renderNode={renderNode}
        />
      ))}
    </div>
  );
}