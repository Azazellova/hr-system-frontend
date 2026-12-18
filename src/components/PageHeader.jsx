export default function PageHeader({ eyebrow, title, subtitle, extra }) 
    { 
        return 
            <div className="page-header">
                <div>
                    <div className="page-eyebrow">{eyebrow}</div>
                    <h1>{title}</h1>{subtitle && <p>{subtitle}</p>}
                </div>
                {extra && 
                <div className="page-header-extra">
                    {extra}
                </div>}
            </div>; 
    }
