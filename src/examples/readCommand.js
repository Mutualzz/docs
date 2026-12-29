const readCommand = ({ name, options }) => {
  const [first] = options;
  if (first?.type === 7 || first?.type === 8) {
    const inner = readCommand(first);
    return { ...inner, name: `${name} ${inner.name}` };
  }

  return {
    name,
    options: Object.fromEntries(
      options.map((option) => [option.name, option.values ?? option.value]),
    ),
  };
};
