import snapshot from '../data/repos-publicos.json';

export function GET() {
  return Response.json(snapshot);
}
