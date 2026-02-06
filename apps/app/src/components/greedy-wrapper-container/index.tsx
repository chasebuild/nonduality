type ComponentChildren = any;

type Props = {
  condition: boolean;
  children: ComponentChildren;
  wrapper: (children: ComponentChildren) => ComponentChildren;
};

const GreedyWrapperContainer = ({ condition, wrapper, children }: Props) => {
  return condition ? wrapper(children) : children;
};

export default GreedyWrapperContainer;
