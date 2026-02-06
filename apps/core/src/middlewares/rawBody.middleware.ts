import { json } from 'body-parser';
import { RequestHandler, Response } from 'express';

import RequestWithRawBody from '../models/requestWithRawBody.interface';

function rawBodyMiddleware(): RequestHandler {
  return json({
    verify: (request: RequestWithRawBody, response: Response, buffer: Buffer) => {
      if (request.url === '/webhook' && Buffer.isBuffer(buffer)) {
        request.rawBody = Buffer.from(buffer);
      }
      return true;
    },
  });
}

export default rawBodyMiddleware;
