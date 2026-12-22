// Checks where the frontend sends API requests.
const ORIGINAL_ENV = process.env;

afterEach(() => {
  process.env = ORIGINAL_ENV;
  jest.resetModules();
});

// Load a fresh copy of api.js with the given REACT_APP_API_URL.
const loadApi = (url) => {
  process.env = { ...ORIGINAL_ENV, REACT_APP_API_URL: url };
  let mod;
  jest.isolateModules(() => { mod = require('./api'); });
  return mod;
};

test('local development: uses /api (the dev proxy) when REACT_APP_API_URL is not set', () => {
  expect(loadApi('').API_BASE).toBe('/api');
});

test('deployed: uses REACT_APP_API_URL + /api', () => {
  const { API_BASE, default: api } = loadApi('https://my-backend.onrender.com');
  expect(API_BASE).toBe('https://my-backend.onrender.com/api');
  expect(api.defaults.baseURL).toBe('https://my-backend.onrender.com/api');
});

test('a trailing slash in the URL is ignored', () => {
  expect(loadApi('https://my-backend.onrender.com/').API_BASE).toBe('https://my-backend.onrender.com/api');
});
