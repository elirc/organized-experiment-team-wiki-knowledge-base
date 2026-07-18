import { switchActorAction } from "@/app/actions";

type ActorSwitcherProps = {
  actors: Array<{
    id: string;
    name: string;
    title: string;
  }>;
  currentActorId: string;
};

export function ActorSwitcher({ actors, currentActorId }: ActorSwitcherProps) {
  return (
    <form action={switchActorAction} className="actor-switcher">
      <input type="hidden" name="redirectTo" value="/" />
      <label htmlFor="actorId">Viewing as</label>
      <select id="actorId" name="actorId" defaultValue={currentActorId}>
        {actors.map((actor) => (
          <option key={actor.id} value={actor.id}>
            {actor.name} · {actor.title}
          </option>
        ))}
      </select>
      <button type="submit" className="button button-secondary">
        Switch
      </button>
    </form>
  );
}
