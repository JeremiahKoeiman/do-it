export type CreateFormFactory<FormConfig, FormGroup> = {
  createForm: (config?: FormConfig) => FormGroup;
};
