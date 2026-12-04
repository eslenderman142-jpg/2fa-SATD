import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config';
import { HttpError } from '../http';
import { UserModel } from '../models';
import { BitacoraService } from './bitacora.service';

export interface PublicAuthUser {
  id: number;
  nombre_completo: string;
  username: string;
  rol: {
    id: number;
    nombre: string;
  };
}

export const AuthService = {
  async login(
    usernameRaw: unknown,
    passwordRaw: unknown,
  ): Promise<{ token: string; usuario: PublicAuthUser }> {
    const username = typeof usernameRaw === 'string' ? usernameRaw.trim() : '';
    const password = typeof passwordRaw === 'string' ? passwordRaw : '';

    if (!username || !password) {
      throw new HttpError(400, 'Debe ingresar usuario y contraseña.');
    }

    const user = await UserModel.findByUsernameWithRole(username);
    if (!user) {
      await BitacoraService.registrarEvento({
        usuarioId: null,
        accion: 'LOGIN_FALLIDO',
        detalle: `Intento fallido de inicio de sesión para el usuario '${username}'.`,
      });
      throw new HttpError(401, 'Credenciales incorrectas.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      await BitacoraService.registrarEvento({
        usuarioId: user.id,
        accion: 'LOGIN_FALLIDO',
        detalle: `Contraseña incorrecta para el usuario '${user.username}'.`,
      });
      throw new HttpError(401, 'Credenciales incorrectas.');
    }

    const signOptions: SignOptions = {
      expiresIn: config.jwt.expiresIn as SignOptions['expiresIn'],
    };

    const token = jwt.sign(
      {
        sub: user.id,
        username: user.username,
        rol: user.rol_nombre,
      },
      config.jwt.secret,
      signOptions,
    );

    await BitacoraService.registrarEvento({
      usuarioId: user.id,
      accion: 'LOGIN_EXITOSO',
      detalle: `Inicio de sesión exitoso (${user.rol_nombre}).`,
    });

    return {
      token,
      usuario: {
        id: user.id,
        nombre_completo: user.nombre_completo,
        username: user.username,
        rol: {
          id: user.rol_id,
          nombre: user.rol_nombre,
        },
      },
    };
  },

  async me(userId: number): Promise<PublicAuthUser> {
    const user = await UserModel.findByIdWithRole(userId);
    if (!user) {
      throw new HttpError(401, 'No autenticado. Inicie sesión.');
    }

    return {
      id: user.id,
      nombre_completo: user.nombre_completo,
      username: user.username,
      rol: {
        id: user.rol_id,
        nombre: user.rol_nombre,
      },
    };
  },

  async logout(userId: number, username: string): Promise<void> {
    await BitacoraService.registrarEvento({
      usuarioId: userId,
      accion: 'LOGOUT',
      detalle: `Cierre de sesión del usuario '${username}'.`,
    });
  },
};
