abstract class FactoryDefinition<Entity> {
  public abstract create(instances: number): Entity[];
  protected abstract definition(): Partial<Entity>;
}

export abstract class BaseFactory<Entity> extends FactoryDefinition<Entity> {
  protected builder(
    Entity: new (params: Partial<Entity>) => Entity,
    definition: () => Partial<Entity>,
    instances = 1,
  ): Entity[] {
    return Array.from({ length: instances }, definition).map(
      (obj: Entity) => new Entity(obj),
    );
  }
}
