module.exports = {
  enforceBuildableLibDependency: true,
  allowCircularSelfDependency: false,
  allow: ['environments', 'configs'],
  depConstraints: [
    {
      sourceTag: '*',
      onlyDependOnLibsWithTags: ['*']
    },
    {
      sourceTag: 'scope:remote-client',
      onlyDependOnLibsWithTags: ['*'],
      notDependOnLibsWithTags: ['scope:remote-client']
    },
    {
      sourceTag: 'scope:remote-lib-components',
      onlyDependOnLibsWithTags: ['*'],
      notDependOnLibsWithTags: ['scope:remote-lib-components', 'scope:client']
    },
    {
      sourceTag: 'scope:oss-lib-components',
      onlyDependOnLibsWithTags: ['scope:oss-lib-core', 'scope:jex-lib-core', 'scope:jex-lib-components']
    },
    {
      sourceTag: 'scope:jex-lib-components',
      onlyDependOnLibsWithTags: ['scope:jex-lib-core']
    }
  ]
};
