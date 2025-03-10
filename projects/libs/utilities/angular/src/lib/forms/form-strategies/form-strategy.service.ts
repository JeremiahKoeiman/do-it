export abstract class FormStrategyService<FormConfig, FormGroup> {
  public abstract shouldUseStrategy(config?: FormConfig): boolean;
  public abstract createForm(config?: FormConfig): FormGroup;
}
