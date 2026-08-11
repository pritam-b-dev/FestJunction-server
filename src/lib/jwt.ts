import jwt, { JwtPayload, Secret } from "jsonwebtoken";

export const signToken = (payload: { id: string; role: string }): string => {
  const secret = (process.env.JWT_SECRET || "default_secret") as Secret;
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";

  return jwt.sign(payload, secret, {
    expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const verifyToken = (token: string): JwtPayload | string => {
  const secret = (process.env.JWT_SECRET || "default_secret") as Secret;
  return jwt.verify(token, secret);
};
