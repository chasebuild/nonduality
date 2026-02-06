export type EditorActionTemplate = {
  actionHandler: any;
  icon: React.ReactNode | JSX.Element;
  title?: string;
  tooltipTitle?: string | React.ReactNode;
  hidden?: boolean;
};

export type AppLayoutSkeleton = {
  appBar: React.ReactNode | React.ReactNode[];
  content: React.ReactNode;
};
