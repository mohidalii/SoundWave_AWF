/*
* FILE : rateLimit.js
* PROJECT : Final Project backend
* PROGRAMMER : Precious Orewen, Mohid ali, che ping che, najaf ali
* FIRST VERSION : 2026-12-14
* DESCRIPTION :
* Limits failed login attempts per IP address, so nobody can
* guess passwords by trying thousands of them.
*/

import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

// Azure sends the user's IP as "1.2.3.4:56789" (IP + port).
// The port changes on every connection, so we remove it,
// otherwise each attempt would look like a new user.
function getUserIp(req) {
  let ip = req.ip || '';

  if (/^\d+\.\d+\.\d+\.\d+:\d+$/.test(ip)) {
    ip = ip.split(':')[0];
  }

  return ipKeyGenerator(ip);
}

export const loginLimiter = rateLimit({
  // 15 minutes
  windowMs: 15 * 60 * 1000,    
  // 10 failed attempts per IP 
  limit: 10,       
  // correct logins do not count             
  skipSuccessfulRequests: true,
  keyGenerator: getUserIp,
  message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});