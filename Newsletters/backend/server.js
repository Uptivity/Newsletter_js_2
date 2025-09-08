import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { buildRoutes } from './routes.js';

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '2mb' }));

const adapter = {
  get: (path, handler) => app.get(path, wrap(handler)),
  post: (path, handler) => app.post(path, wrap(handler)),
  put: (path, handler) => app.put(path, wrap(handler)),
  del: (path, handler) => app.delete(path, wrap(handler)),
  send: (res, status, data) => res.status(status).json(data),
};

function wrap(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Internal Server Error', message: String(e) });
    }
  };
}

buildRoutes(adapter);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

