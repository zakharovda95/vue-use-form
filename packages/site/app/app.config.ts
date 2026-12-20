export default defineAppConfig({
  ui: {
    checkbox: { slots: { label: 'cursor-pointer' } },
    radioGroup: { slots: { label: 'cursor-pointer' } },
    colors: {
      primary: 'green',
      secondary: 'sky',
      success: 'green',
      info: 'blue',
      warning: 'amber',
      error: 'red',
      neutral: 'neutral',
    },
  },
});
