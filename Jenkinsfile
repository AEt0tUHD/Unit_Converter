pipeline {
  agent any
  tools { nodejs 'Node22' }
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Install') { steps { sh 'npm ci' } }
    stage('Lint') { steps { sh 'npm run lint' } }
    stage('Tests') { steps { sh 'npm run test:coverage' } }
    stage('Package') { steps { sh 'npm pack --dry-run' } }
    stage('Publish') {
      when { buildingTag() }
      steps {
        withCredentials([string(credentialsId: 'npm-token', variable: 'NODE_AUTH_TOKEN')]) {
          sh '''
            printf \"//registry.npmjs.org/:_authToken=%s\\n\" \"$NODE_AUTH_TOKEN\" > .npmrc
            npm publish --access public
            rm -f .npmrc
          '''
        }
      }
    }
  }
}