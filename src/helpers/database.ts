export function getMongoURI(
  username: string,
  password: string,
  host: string,
  port: number,
  databaseName: string,
): string {
  const auth = username && password
    ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@`
    : '';
  const query = auth ? '?authSource=admin' : '';
  return `mongodb://${auth}${host}:${port}/${databaseName}${query}`;
}
