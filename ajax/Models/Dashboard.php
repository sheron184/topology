<?php
require_once 'BaseModel.php';

class Dashboard extends BaseModel
{
    protected string $table = 'mod_sipmontopology_dashboard';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
