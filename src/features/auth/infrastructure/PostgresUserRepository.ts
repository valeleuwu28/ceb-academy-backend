import type {
  UserRepository,
  CreateUserInput,
} from "@core/ports/UserRepository.js";
import type {
  User,
  UserWithPassword,
  UserRole,
} from "@core/domain/entities/User.js";
import { query } from "@shared/config/db.js";

interface UserRow {
  id: string | number;
  role_id: string | number;
  username: string;
  email: string;
  password_hash: string;
  full_name: string | null;
  email_verified: boolean;
  is_active: boolean;
  last_login_at: Date | null;
  created_at: Date;
  updated_at: Date;
  role_name: UserRole;
}

function mapRow(
  row: UserRow,
  includePassword = false,
): User | UserWithPassword {
  const base: User = {
    id: Number(row.id),
    roleId: Number(row.role_id),
    username: row.username,
    email: row.email,
    fullName: row.full_name,
    role: row.role_name,
    isActive: row.is_active,
    emailVerified: row.email_verified,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (includePassword) {
    return { ...base, passwordHash: row.password_hash };
  }
  return base;
}

const BASE_SELECT = `
  SELECT
    u.id, u.role_id, u.username, u.email, u.password_hash,
    u.full_name, u.email_verified, u.is_active,
    u.last_login_at, u.created_at, u.updated_at,
    r.name AS role_name
  FROM users u
  JOIN roles r ON r.id = u.role_id
  WHERE u.deleted_at IS NULL
`;

export class PostgresUserRepository implements UserRepository {
  async findById(id: number): Promise<User | null> {
    const rows = await query<UserRow>(`${BASE_SELECT} AND u.id = $1`, [id]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByEmail(email: string): Promise<UserWithPassword | null> {
    const rows = await query<UserRow>(
      `${BASE_SELECT} AND LOWER(u.email) = LOWER($1)`,
      [email],
    );
    return rows[0] ? (mapRow(rows[0], true) as UserWithPassword) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const rows = await query<UserRow>(`${BASE_SELECT} AND u.username = $1`, [
      username,
    ]);
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async findByEmailOrUsername(
    identifier: string,
  ): Promise<UserWithPassword | null> {
    const rows = await query<UserRow>(
      `${BASE_SELECT} AND (LOWER(u.email) = LOWER($1) OR u.username = $1)`,
      [identifier],
    );
    return rows[0] ? (mapRow(rows[0], true) as UserWithPassword) : null;
  }

  async create(input: CreateUserInput): Promise<User> {
    const rows = await query<UserRow>(
      `WITH inserted AS (
        INSERT INTO users (role_id, username, email, password_hash, full_name)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      )
      SELECT i.*, r.name AS role_name
      FROM inserted i
      JOIN roles r ON r.id = i.role_id`,
      [
        input.roleId,
        input.username,
        input.email,
        input.passwordHash,
        input.fullName ?? null,
      ],
    );
    return mapRow(rows[0]) as User;
  }

  async updateLastLogin(userId: number): Promise<void> {
    await query(`UPDATE users SET last_login_at = NOW() WHERE id = $1`, [
      userId,
    ]);
  }
}
