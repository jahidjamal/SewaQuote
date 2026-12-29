import Card from '../../components/Card'
import PageLayout from '../../components/PageLayout'

export default function ProviderHome() {
  return (
    <PageLayout>
      <h1 className="text-2xl font-bold">Provider home</h1>
      <Card title="Coming next">
        <p className="text-sm text-slate-600">Your profile, document checks and matching requests will be here.</p>
      </Card>
    </PageLayout>
  )
}
