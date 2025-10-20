/**** CRACO config to ensure PostCSS pipeline runs Tailwind in CRA ****/
module.exports = {
  style: {
    postcss: {
      plugins: [
        require('tailwindcss'),
        require('autoprefixer'),
      ],
    },
  },
};
