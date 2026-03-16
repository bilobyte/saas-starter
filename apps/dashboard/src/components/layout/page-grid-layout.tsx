import type { ReactNode } from "react"
import { PageContainer } from "./page-layout"

type PageGridLayoutProps = {
    top?: ReactNode
    main?: ReactNode
    side?: ReactNode
}

export const PageGridLayout = ({ top, main, side }: PageGridLayoutProps) => {
    return (
        <PageContainer>
            <div className="space-y-4">
                {top && <div>{top}</div>}
                <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
                    {main && <div className="space-y-4">{main}</div>}
                    {side && <div className="space-y-4">{side}</div>}
                </div>
            </div>
        </PageContainer>
    )
}