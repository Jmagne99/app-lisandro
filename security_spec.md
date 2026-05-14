# Security Spec - Módulo Contactos

## 1. Data Invariants
- Un contacto debe pertenecer a un `ownerId` válido (el usuario autenticado).
- Las interacciones deben estar vinculadas a un contacto existente y el `ownerId` debe coincidir con quien la crea.
- Los tipos de contacto son configurables por cualquier usuario administrativo pero visibles para todos.
- La fecha `createdAt` es inmutable.

## 2. The "Dirty Dozen" Payloads (Red Team Test)
1. **Identity Spoofing**: Intentar crear un contacto con el `ownerId` de otro usuario. -> DENIED
2. **Shadow Field Injection**: Intentar agregar un campo `isAdmin: true` a un contacto. -> DENIED
3. **Ghost Interaction**: Crear una interacción para un contacto que no pertenece al usuario. -> DENIED
4. **Invalid Type ID**: Vincular un contacto a un `typeId` que no existe. -> DENIED
5. **Malicious ID Poisoning**: Usar un ID de 2MB para un contacto. -> DENIED
6. **Date Backdating**: Intentar poner una fecha `createdAt` del año 2000. -> DENIED
7. **Status Bypass**: Cambiar el estado de un contacto cerrado sin permisos especiales. -> DENIED
8. **PII Leak**: Un usuario no autenticado intentando leer la lista de emails. -> DENIED
9. **Bulk Delete Attack**: Intentar borrar todos los contactos de una vez. -> DENIED
10. **Note Tampering**: Modificar las notas de un contacto que no eres dueño. -> DENIED
11. **Orphaned Interaction**: Crear una interacción sin `contactId`. -> DENIED
12. **System Field Update**: Intentar modificar `updatedAt` manualmente sin usar `request.time`. -> DENIED

## 3. Test Runner (Draft)
Se implementarán validaciones en `isValidContact` y `isValidInteraction`.
