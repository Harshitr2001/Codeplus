import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

const SESSION = { audience: 'session', expiresIn: '15d' };
const VIDEO = { audience: 'video', expiresIn: '2h' };

const sign = (payload, options) =>
  jwt.sign(payload, config.jwtSecret, { algorithm: 'HS256', ...options });

const verify = (token, audience) => {
  try {
    return jwt.verify(token, config.jwtSecret, {
      algorithms: ['HS256'],
      audience,
    });
  } catch {
    return null;
  }
};

export const signSessionToken = user =>
  sign({ id: user._id.toString(), version: user.tokenVersion }, SESSION);

export const verifySessionToken = token => verify(token, SESSION.audience);

export const signVideoToken = (user, lecture) =>
  sign({ id: user._id.toString(), lecture: lecture._id.toString() }, VIDEO);

export const verifyVideoToken = token => verify(token, VIDEO.audience);

export const hashToken = token =>
  crypto.createHash('sha256').update(token).digest('hex');

/** Returns the token to email and the hash to store, so a database leak reveals no usable link. */
export const createLinkToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
};
