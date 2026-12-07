-- MBU-09 y MBU-10: contraseñas cifradas con bcrypt (10 rondas) para las cuentas de demostración.
-- Contraseñas en texto: Ciudadano123, Operario123 y Admin12345 (solo datos de prueba).
UPDATE ciudadano
   SET contrasena_hash = '$2a$10$QlnYGQ4CtBiv1wl4Litqe.dyN.kka0BZRhwpk6/GLemVOouOp4pbq'
 WHERE contrasena_hash LIKE '$2b$10$hashDePrueba%';

UPDATE operario
   SET contrasena_hash = '$2a$10$EsoNVpJyis7p3.sNbyibF.sYURWDYkJBtH.DGtp7c68pI9WIf/5Zy'
 WHERE contrasena_hash IS NULL;

UPDATE administrador
   SET contrasena_hash = '$2a$10$fqYrlq/88VwIQQjyFjKs1.M36NLqSk4Mjdo4oKu1QK7YVCrMLQsy2'
 WHERE contrasena_hash LIKE '$2b$10$hashDePrueba%';
