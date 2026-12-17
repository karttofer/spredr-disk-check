import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useParams,
  useLocation,
} from "react-router-dom";
import "./catalog.css";

interface Character {
  id: number;
  name: string;
  image: string;
  species: string;
  status: string;
  gender: string;
  type: string;
  origin: { name: string };
  location: { name: string };
  episode: string[];
}
const api = "https://rickandmortyapi.com/api/character";
const labels: Record<string, string> = {
  Alive: "Vivo",
  Dead: "Muerto",
  unknown: "Desconocido",
  Male: "Masculino",
  Female: "Femenino",
  Human: "Humano",
  Alien: "Alienígena",
  Genderless: "Sin género",
};
const translate = (value: string) => labels[value] || value;

let catalog: Character[] = [];
let nextPage = 1;
let complete = false;

async function request(url: string, signal: AbortSignal) {
  for (let i = 0; ; i++) {
    try {
      const response = await fetch(url, { signal });
      if (response.ok || response.status === 404) return response;
      throw Error();
    } catch (error) {
      if (signal.aborted || i >= 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** i));
    }
  }
}

function useCharacters(id?: string) {
  const [items, setItems] = useState<Character[]>([]);
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setItems(id ? [] : catalog);
      if (!id && complete) return;
      setError("");
      if (id && !/^[1-9]\d*$/.test(id))
        return setError("Personaje no encontrado.");
      let page = nextPage;
      do {
        const response = await request(
          id ? `${api}/${id}` : `${api}?page=${page}`,
          signal,
        );
        if (response.status === 404)
          return setError("Personaje no encontrado.");
        if (!response.ok) throw Error();
        const data = await response.json();
        if (signal.aborted) return;
        if (id) return setItems([data]);
        catalog = catalog.concat(data.results);
        setItems(catalog);
        page++;
        nextPage = page;
        complete = !data.info.next;
        if (complete) return;
        await new Promise((resolve) => setTimeout(resolve, 300));
      } while (!signal.aborted);
    }
    load().catch(() => {
      if (!signal.aborted) setError("No se pudo completar la carga.");
    });
    return () => controller.abort();
  }, [id, attempt]);
  const notice = error ? (
    <p role="alert">
      {error} <button onClick={() => retry(attempt + 1)}>Reintentar</button>
    </p>
  ) : (
    !items.length && <p role="status">Cargando…</p>
  );
  return { items, notice };
}

function Catalog() {
  const { items, notice } = useCharacters();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [species, setSpecies] = useState("");
  const visible = items.filter(
    (c) =>
      c.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!status || status === c.status) &&
      (!species || species === c.species),
  );
  return (
    <>
      <h1>Personajes</h1>
      <section className="filters">
        <input
          type="search"
          aria-label="Buscar por nombre"
          placeholder="Buscar por nombre…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Estado"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {["Alive", "Dead", "unknown"].map((s) => (
            <option key={s} value={s}>
              {translate(s)}
            </option>
          ))}
        </select>
        <select
          aria-label="Especie"
          value={species}
          onChange={(e) => setSpecies(e.target.value)}
        >
          <option value="">Todas las especies</option>
          {Array.from(new Set(items.map((c) => c.species)))
            .sort()
            .map((s) => (
              <option key={s} value={s}>
                {translate(s)}
              </option>
            ))}
        </select>
      </section>
      {notice}
      {!!items.length && (
        <p>
          {visible.length
            ? `${visible.length} ${visible.length === 1 ? "personaje" : "personajes"}${complete || notice ? "" : " · Cargando más…"}`
            : "Sin coincidencias"}
        </p>
      )}
      <section className="grid">
        {visible.map((c) => (
          <Link
            className="card"
            key={c.id}
            to={`/character/${c.id}`}
            aria-label={c.name}
          >
            <img src={c.image} loading="lazy" alt="" />
            <div>
              <strong>{c.name}</strong>
              <small>
                {translate(c.status)} · {translate(c.species)}
              </small>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}

function Detail() {
  const { id } = useParams();
  const {
    items: [c],
    notice,
  } = useCharacters(id);
  return (
    <>
      <Link to="/">← Volver a personajes</Link>
      {notice}
      {c && (
        <article>
          <img src={c.image} alt={c.name} />
          <div>
            <small>FICHA #{c.id}</small>
            <h1>{c.name}</h1>
            <dl>
              {Object.entries({
                Estado: c.status,
                Especie: c.species,
                Género: c.gender,
                Tipo: c.type || "Sin especificar",
                Origen: c.origin.name,
                Ubicación: c.location.name,
                Episodios: String(c.episode.length),
              }).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{translate(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      )}
    </>
  );
}

export function Directory() {
  const { pathname } = useLocation();
  return (
    <>
      <header>
        <Link to="/">
          Rick <span>&</span> Morty
        </Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/character/:id" element={<Detail key={pathname} />} />
        </Routes>
      </main>
      <footer>
        Datos de{" "}
        <a href="https://rickandmortyapi.com/">The Rick and Morty API</a>
      </footer>
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Directory />
    </BrowserRouter>
  );
}
